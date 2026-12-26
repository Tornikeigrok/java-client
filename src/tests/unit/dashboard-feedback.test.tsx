import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { DashboardFeedback } from '@/components/dashboard/components/dashboard-feedback';
import {
    FEEDBACK_ALREADY_SENT_TOAST,
    FEEDBACK_COPY as COPY,
    FEEDBACK_ENDPOINT,
    FEEDBACK_ERROR,
    FEEDBACK_SENT_TOAST,
    MAX_FEEDBACK_LENGTH,
    STAR_RATINGS,
} from '@/components/dashboard/constants/dashboard-feedback-constants';
import { Toaster } from '@/ui/toaster';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const VALIDATE = '/api/auth/validate';
const newUser: SignInResponse = { ...testUser, feedbackGiven: false };

const renderFeedback = async (user: SignInResponse = newUser, reply: Reply = [201]) => {
    const routes: Record<string, Reply> = { [VALIDATE]: [200, user], [FEEDBACK_ENDPOINT]: reply };
    const fetchMock = stubFetch(routes);
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    renderWithProviders(<><Toaster /><DashboardFeedback /></>, { client });
    await waitFor(() => expect(client.isFetching()).toBe(0));
    return { client, routes, fetchMock, user: userEvent.setup() };
};

const section = () => screen.queryByRole('region', { name: `${COPY.title} ${COPY.accent}` });
const star = (name: string) => screen.getByRole('radio', { name });
const message = () => screen.getByRole('textbox', { name: COPY.message });
const submit = () => screen.getByRole('button', { name: COPY.submit });

const fillAndSend = async (user: ReturnType<typeof userEvent.setup>, text = 'Loved it') => {
    await user.click(star('4 stars'));
    await user.type(message(), text);
    await user.click(submit());
};

afterEach(() => vi.unstubAllGlobals());

describe('DashboardFeedback', () => {
    it('asks a customer who has not given feedback, with nothing chosen for them', async () => {
        await renderFeedback();

        expect(section()).toHaveTextContent(COPY.body);
        expect(screen.getByRole('group', { name: COPY.rating })).toBeInTheDocument();
        expect(screen.getAllByRole('radio')).toHaveLength(STAR_RATINGS.length);
        for (const { label } of STAR_RATINGS) expect(star(label)).not.toBeChecked();
        expect(message()).toHaveValue('');
        expect(message()).toHaveAttribute('maxlength', String(MAX_FEEDBACK_LENGTH));
    });

    it.each([
        ['already gave feedback', { ...testUser, feedbackGiven: true }],
        ['just signed in, before the server has said', testUser],
    ])('stays hidden when the customer %s', async (_, user) => {
        await renderFeedback(user);

        expect(section()).not.toBeInTheDocument();
    });

    it('appears once the server says there is no feedback yet', async () => {
        const { client } = await renderFeedback(testUser);
        act(() => void client.setQueryData(ME_QUERY_KEY, newUser));

        await waitFor(() => expect(section()).toBeInTheDocument());
    });

    it('sends the stars as a number and the message trimmed', async () => {
        const { user, fetchMock } = await renderFeedback();
        await fillAndSend(user, '  Loved it  ');

        await waitFor(() => expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toEqual([['POST', { feedback: 'Loved it', stars: 4 }]]));
    });

    it('says thank you, then goes away and stays away', async () => {
        const { user, client } = await renderFeedback();
        await fillAndSend(user);

        expect(await screen.findByText(FEEDBACK_SENT_TOAST.title)).toBeInTheDocument();
        expect(screen.getByText(FEEDBACK_SENT_TOAST.description)).toBeInTheDocument();
        await waitFor(() => expect(section()).not.toBeInTheDocument());
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...testUser, feedbackGiven: true });
    });

    it('goes away too when the feedback was already sent from another device', async () => {
        const { user, client } = await renderFeedback(newUser, [409, { code: 'CONFLICT' }]);
        await fillAndSend(user);

        expect(await screen.findByText(FEEDBACK_ALREADY_SENT_TOAST.title)).toBeInTheDocument();
        expect(screen.queryByText(FEEDBACK_SENT_TOAST.title)).not.toBeInTheDocument();
        await waitFor(() => expect(section()).not.toBeInTheDocument());
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...testUser, feedbackGiven: true });
    });

    it('asks for both fields before sending anything', async () => {
        const { user, fetchMock } = await renderFeedback();
        await user.click(submit());

        expect(await screen.findByText('Please choose a rating.')).toBeInTheDocument();
        expect(screen.getByRole('group', { name: COPY.rating })).toHaveAccessibleDescription('Please choose a rating.');
        expect(message()).toBeInvalid();
        expect(message()).toHaveAccessibleDescription('Please write a few words.');
        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toHaveLength(0);
    });

    it('does not take spaces for a message', async () => {
        const { user, fetchMock } = await renderFeedback();
        await fillAndSend(user, '   ');

        expect(await screen.findByText('Please write a few words.')).toBeInTheDocument();
        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toHaveLength(0);
    });

    it.each<[string, Reply | undefined]>([
        ['the server fails', [500, {}]],
        ['the server refuses it', [400, {}]],
        ['the network is down', undefined],
    ])('keeps what they wrote when %s, so they can try again', async (_, reply) => {
        const { user, routes, client } = await renderFeedback();
        if (reply) routes[FEEDBACK_ENDPOINT] = reply;
        else delete routes[FEEDBACK_ENDPOINT];
        await fillAndSend(user);

        expect(await screen.findByText(FEEDBACK_ERROR)).toBeInTheDocument();
        expect(screen.queryByText(FEEDBACK_SENT_TOAST.title)).not.toBeInTheDocument();
        expect(message()).toHaveValue('Loved it');
        expect(star('4 stars')).toBeChecked();
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(newUser);

        routes[FEEDBACK_ENDPOINT] = [201];
        await user.click(submit());

        await waitFor(() => expect(section()).not.toBeInTheDocument());
    });

    it('sends once, however often the button is clicked', async () => {
        const { user, fetchMock } = await renderFeedback(newUser, 'never');
        await fillAndSend(user);

        const sending = await screen.findByRole('button', { name: COPY.sending });
        expect(sending).toHaveAttribute('aria-busy', 'true');
        await user.click(sending);
        await user.click(sending);

        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toHaveLength(1);
    });
});
