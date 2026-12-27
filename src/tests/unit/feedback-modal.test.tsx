import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ME_QUERY_KEY, useMe, type SignInResponse } from '@/components/auth/hooks/use-login';
import { FeedbackPanel } from '@/components/settings/components/feedback-panel';
import {
    FEEDBACK_ALREADY_SENT_TOAST,
    FEEDBACK_COPY as COPY,
    FEEDBACK_ENDPOINT,
    FEEDBACK_ERROR,
    FEEDBACK_PANEL_COPY as PANEL,
    FEEDBACK_SENT_TOAST,
    MAX_FEEDBACK_LENGTH,
    STAR_RATINGS,
} from '@/components/settings/constants/feedback-constants';
import { Toaster } from '@/ui/toaster';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { createTestClient, renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const VALIDATE = '/api/auth/validate';
const newUser: SignInResponse = { ...testUser, feedbackGiven: false };

const Panel = () => {
    const { data: user } = useMe();
    return user ? <FeedbackPanel user={user} /> : null;
};

const renderPanel = async (user: SignInResponse = newUser, reply: Reply = [201]) => {
    const routes: Record<string, Reply> = { [VALIDATE]: [200, user], [FEEDBACK_ENDPOINT]: reply };
    const fetchMock = stubFetch(routes);
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    renderWithProviders(<><Toaster /><Panel /></>, { client });
    await waitFor(() => expect(client.isFetching()).toBe(0));
    return { client, routes, fetchMock, user: userEvent.setup() };
};

const renderFeedback = async (...args: Parameters<typeof renderPanel>) => {
    const rendered = await renderPanel(...args);
    await rendered.user.click(openButton()!);
    return rendered;
};

const openButton = () => screen.queryByRole('button', { name: PANEL.open });
const modal = () => screen.queryByRole('dialog', { name: `${COPY.title} ${COPY.accent}` });
const expectDone = async () => {
    await waitFor(() => expect(modal()).not.toBeInTheDocument());
    expect(screen.getByText(PANEL.given)).toBeInTheDocument();
    expect(openButton()).not.toBeInTheDocument();
};
const star = (name: string) => screen.getByRole('radio', { name });
const message = () => screen.getByRole('textbox', { name: COPY.message });
const submit = () => screen.getByRole('button', { name: COPY.submit });

const fillAndSend = async (user: ReturnType<typeof userEvent.setup>, text = 'Loved it') => {
    await user.click(star('4 stars'));
    await user.type(message(), text);
    await user.click(submit());
};

afterEach(() => vi.unstubAllGlobals());

describe('FeedbackPanel', () => {
    it('waits for the customer to open it', async () => {
        await renderPanel();

        expect(screen.getByText(PANEL.label)).toBeInTheDocument();
        expect(openButton()).toBeInTheDocument();
        expect(modal()).not.toBeInTheDocument();
    });

    it('thanks a customer who already gave feedback instead of asking again', async () => {
        await renderPanel({ ...testUser, feedbackGiven: true });

        expect(screen.getByText(PANEL.thanks)).toBeInTheDocument();
        expect(screen.queryByText(PANEL.label)).not.toBeInTheDocument();
        await expectDone();
    });

    it('does not claim to have feedback before the server has said', async () => {
        await renderPanel(testUser);

        expect(openButton()).toBeInTheDocument();
        expect(screen.queryByText(PANEL.given)).not.toBeInTheDocument();
    });
});

describe('FeedbackModal', () => {
    it('opens with nothing chosen for them', async () => {
        await renderFeedback();

        expect(modal()).toHaveAccessibleDescription(COPY.body);
        expect(screen.getByRole('group', { name: COPY.rating })).toBeInTheDocument();
        expect(screen.getAllByRole('radio')).toHaveLength(STAR_RATINGS.length);
        for (const { label } of STAR_RATINGS) expect(star(label)).not.toBeChecked();
        expect(message()).toHaveValue('');
        expect(message()).toHaveAttribute('maxlength', String(MAX_FEEDBACK_LENGTH));
    });

    it('closes without sending, and can be opened again', async () => {
        const { user, fetchMock } = await renderFeedback();
        await user.click(screen.getByRole('button', { name: 'Close' }));

        await waitFor(() => expect(modal()).not.toBeInTheDocument());
        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toHaveLength(0);

        await user.click(openButton()!);
        expect(modal()).toBeInTheDocument();
    });

    it('sends the stars as a number and the message trimmed', async () => {
        const { user, fetchMock } = await renderFeedback();
        await fillAndSend(user, '  Loved it  ');

        await waitFor(() => expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toEqual([['POST', { feedback: 'Loved it', stars: 4 }]]));
    });

    it('says thank you, then closes and stops asking', async () => {
        const { user, client } = await renderFeedback();
        await fillAndSend(user);

        expect(await screen.findByText(FEEDBACK_SENT_TOAST.title)).toBeInTheDocument();
        expect(screen.getByText(FEEDBACK_SENT_TOAST.description)).toBeInTheDocument();
        await expectDone();
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...testUser, feedbackGiven: true });
    });

    it('closes too when the feedback was already sent from another device', async () => {
        const { user, client } = await renderFeedback(newUser, [409, { code: 'CONFLICT' }]);
        await fillAndSend(user);

        expect(await screen.findByText(FEEDBACK_ALREADY_SENT_TOAST.title)).toBeInTheDocument();
        expect(screen.queryByText(FEEDBACK_SENT_TOAST.title)).not.toBeInTheDocument();
        expect(screen.queryByText(FEEDBACK_ERROR)).not.toBeInTheDocument();
        await expectDone();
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

        await expectDone();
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
