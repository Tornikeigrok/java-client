import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { Contact } from '@/components/contact/contact';
import {
    CONTACT_COPY as COPY,
    CONTACT_ENDPOINT,
    CONTACT_ERRORS,
    CONTACT_META,
    CONTACT_SENT_COPY as SENT,
    MAX_CONTACT_MESSAGE_LENGTH,
} from '@/components/contact/constants/contact-constants';
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { QUOTE_COPY } from '@/components/quotes/constants/quotes-constants';
import { RESCHEDULE_COPY } from '@/components/visits/constants/visits-constants';
import { visitTime } from '@/components/visits/utils/visits-utils';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const VALIDATE = '/api/auth/validate';
const SERVER_MESSAGE_LIMIT = 2000;
const ABOUT = 'Question about quote #5';

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const emailField = () => screen.getByRole('textbox', { name: `${COPY.from} ${COPY.fromLabel}` });
const messageField = () => screen.getByRole('textbox', { name: COPY.message });
const submit = () => userEvent.click(screen.getByRole('button', { name: COPY.submit }));
const sentHeading = { level: 2, name: `${SENT.title} ${SENT.accent}` };
const sentMessages = () => callsTo(fetchMock, CONTACT_ENDPOINT);

const renderContact = async ({ user = testUser, about }: { user?: SignInResponse | null; about?: string } = {}) => {
    routes[VALIDATE] = user ? [200, user] : [401, {}];
    renderWithProviders(<Contact />, { route: { pathname: CONTACT_ROUTE, state: about ? { about } : null } });
    await screen.findByRole('heading', { level: 1, name: `${COPY.title} ${COPY.accent}` });
};

const writeAndSend = async (message = 'Do you organize garages?') => {
    await userEvent.type(messageField(), message);
    await submit();
};

beforeEach(() => {
    routes = { '/api/bookings': [200, []], [CONTACT_ENDPOINT]: [204] };
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('Contact: who sees what', () => {
    it('fills in the email of a signed-in customer and keeps their menu', async () => {
        await renderContact();

        expect(emailField()).toHaveValue(testUser.email);
        expect(messageField()).toHaveValue('');
        expect(screen.getByRole('navigation', { name: 'Dashboard' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: `${BRAND_NAME} home` })).not.toBeInTheDocument();
    });

    it('opens for a visitor, with an empty email and the public header', async () => {
        await renderContact({ user: null });

        expect(emailField()).toHaveValue('');
        expect(screen.getByRole('link', { name: `${BRAND_NAME} home` })).toHaveAttribute('href', '/');
        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();
    });

    it('waits to know who it is, so the email is not left empty', () => {
        routes[VALIDATE] = 'never';
        renderWithProviders(<Contact />, { route: CONTACT_ROUTE });

        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('has its own title and description, and can appear in search results', async () => {
        await renderContact({ user: null });

        await waitFor(() => expect(document.title).toBe(CONTACT_META.title));
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute('content', CONTACT_META.description);
        expect(document.head.querySelector('meta[name="robots"]')).not.toBeInTheDocument();
    });
});

describe('Contact: checking the form', () => {
    it('asks a visitor for both fields and sends nothing', async () => {
        await renderContact({ user: null });
        await submit();

        await waitFor(() => expect(messageField()).toHaveAccessibleDescription('Please write a message.'));
        expect(emailField()).toHaveAccessibleDescription('Please enter a valid email address.');
        expect(emailField()).toBeInvalid();
        expect(messageField()).toBeInvalid();
        expect(sentMessages()).toEqual([]);
    });

    it('does not take spaces for a message', async () => {
        await renderContact();
        await writeAndSend('   ');

        expect(await screen.findByRole('alert')).toHaveTextContent('Please write a message.');
        expect(sentMessages()).toEqual([]);
    });

    it('does not take the subject for a message', async () => {
        await renderContact({ about: ABOUT });
        await submit();

        expect(await screen.findByRole('alert')).toHaveTextContent('Please write a message.');
        expect(sentMessages()).toEqual([]);
    });

    it('stops typing at the longest message it accepts', async () => {
        await renderContact();
        expect(messageField()).toHaveAttribute('maxlength', String(MAX_CONTACT_MESSAGE_LENGTH));
    });
});

describe('Contact: sending', () => {
    it('sends the email and the trimmed message once', async () => {
        await renderContact();
        await writeAndSend('  Do you organize garages?  ');

        expect(await screen.findByRole('heading', sentHeading)).toBeInTheDocument();
        expect(sentMessages()).toEqual([['POST', { from: testUser.email, message: 'Do you organize garages?' }]]);
    });

    it('sends the corrected email, and says the reply goes there', async () => {
        await renderContact();
        await userEvent.clear(emailField());
        await userEvent.type(emailField(), 'jane@work.example');
        await writeAndSend();

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([['POST', { from: 'jane@work.example', message: 'Do you organize garages?' }]]);
        expect(screen.getByText('jane@work.example')).toBeInTheDocument();
    });

    it('shows what the message is about, and sends it as the first line', async () => {
        await renderContact({ about: ABOUT });
        expect(screen.getByText(ABOUT)).toBeInTheDocument();
        await writeAndSend('Can you skip the pantry?');

        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([['POST', { from: testUser.email, message: `${ABOUT}\n\nCan you skip the pantry?` }]]);
    });

    it('has no subject line when opened from the menu', async () => {
        await renderContact();
        expect(screen.queryByText(COPY.about)).not.toBeInTheDocument();
    });

    it.each([
        ['a quote', QUOTE_COPY.contactAbout(Number.MAX_SAFE_INTEGER)],
        ['a visit', RESCHEDULE_COPY.contactAbout(visitTime('2026-09-30', '10:30:00'))],
    ])('stays within the limit of the API with the longest message about %s', async (_, about) => {
        await renderContact({ about });
        fireEvent.change(messageField(), { target: { value: 'a'.repeat(MAX_CONTACT_MESSAGE_LENGTH) } });
        await submit();

        await screen.findByRole('heading', sentHeading);
        const [[, body]] = sentMessages() as [string, { message: string }][];
        expect(body.message.length).toBeGreaterThan(MAX_CONTACT_MESSAGE_LENGTH);
        expect(body.message.length).toBeLessThanOrEqual(SERVER_MESSAGE_LIMIT);
    });

    it('says it is sending, and ignores a second click', async () => {
        routes[CONTACT_ENDPOINT] = 'never';
        await renderContact();
        await writeAndSend();

        const button = await screen.findByRole('button', { name: COPY.sending });
        await userEvent.click(button);

        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(messageField()).toHaveAttribute('readonly');
        expect(sentMessages()).toHaveLength(1);
        expect(screen.queryByRole('heading', sentHeading)).not.toBeInTheDocument();
    });
});

describe('Contact: when it fails', () => {
    it.each<[string, Reply | undefined, string]>([
        ['too many messages', [429, { detail: 'raw server text' }], CONTACT_ERRORS.tooMany],
        ['a refused message', [400, { detail: 'raw server text' }], CONTACT_ERRORS.generic],
        ['a broken server', [500, { detail: 'raw server text' }], CONTACT_ERRORS.generic],
        ['a lost connection', undefined, CONTACT_ERRORS.network],
    ])('explains %s and keeps what they wrote', async (_, reply, problem) => {
        if (reply) routes[CONTACT_ENDPOINT] = reply;
        else delete routes[CONTACT_ENDPOINT];
        await renderContact();
        await writeAndSend();

        expect(await screen.findByRole('alert')).toHaveTextContent(problem);
        expect(messageField()).toHaveValue('Do you organize garages?');
        expect(screen.queryByText('raw server text')).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', sentHeading)).not.toBeInTheDocument();
    });

    it('can be sent again without typing it again', async () => {
        routes[CONTACT_ENDPOINT] = [500, {}];
        await renderContact();
        await writeAndSend();
        await screen.findByRole('alert');

        routes[CONTACT_ENDPOINT] = [204];
        await submit();

        await screen.findByRole('heading', sentHeading);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        const [first, second] = sentMessages();
        expect(second).toEqual(first);
    });
});

describe('Contact: after sending', () => {
    it('moves to the thank-you, where the form can no longer be used', async () => {
        await renderContact();
        await writeAndSend();

        const heading = await screen.findByRole('heading', sentHeading);
        await waitFor(() => expect(heading).toHaveFocus());
        expect(screen.getByText(testUser.email)).toBeInTheDocument();
        expect(messageField().closest('[inert]')).not.toBeNull();
        expect(within(heading.parentElement!).getByRole('button', { name: SENT.again }).closest('[inert]')).toBeNull();
    });

    it('starts an empty message to write another, keeping the email', async () => {
        await renderContact({ user: null });
        await userEvent.type(emailField(), 'sam@example.com');
        await writeAndSend('First');
        await userEvent.click(await screen.findByRole('button', { name: SENT.again }));

        expect(screen.queryByRole('heading', sentHeading)).not.toBeInTheDocument();
        expect(messageField()).toHaveValue('');
        expect(messageField()).toHaveFocus();
        expect(messageField().closest('[inert]')).toBeNull();
        expect(emailField()).toHaveValue('sam@example.com');

        await writeAndSend('Second');
        await screen.findByRole('heading', sentHeading);
        expect(sentMessages()).toEqual([
            ['POST', { from: 'sam@example.com', message: 'First' }],
            ['POST', { from: 'sam@example.com', message: 'Second' }],
        ]);
    });
});
