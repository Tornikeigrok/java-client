import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthRightContent } from '@/components/auth/auth-right-content';
import { AUTH_ERRORS, GOOGLE_SIGN_IN, LOGIN_RIGHT } from '@/components/auth/constants/auth-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const ENDPOINT = '/api/auth/oauth/google/authorization';
const GOOGLE_URL = 'https://accounts.google.com/o/oauth2/v2/auth?state=abc';

const renderSignIn = (routes: Record<string, Reply> = {}, route = '/signin') => {
    const location = { href: 'http://localhost/signin' };
    vi.stubGlobal('location', location);
    const fetchMock = stubFetch(routes);
    renderWithProviders(<AuthRightContent />, { route });
    return { location, fetchMock };
};

const clickGoogle = () => userEvent.click(screen.getByRole('button', { name: GOOGLE_SIGN_IN.label }));

afterEach(() => vi.unstubAllGlobals());

describe('Google sign-in', () => {
    it('opens the Google page the server returns', async () => {
        const { location, fetchMock } = renderSignIn({ [ENDPOINT]: [200, { url: GOOGLE_URL }] });

        await clickGoogle();

        await waitFor(() => expect(location.href).toBe(GOOGLE_URL));
        expect(callsTo(fetchMock, ENDPOINT)).toEqual([['POST', undefined]]);
    });

    it('does not validate or send the empty email form', async () => {
        const { location, fetchMock } = renderSignIn({ [ENDPOINT]: [200, { url: GOOGLE_URL }] });

        await clickGoogle();

        await waitFor(() => expect(location.href).toBe(GOOGLE_URL));
        expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'false');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('shows progress and ignores more clicks while the request runs', async () => {
        const { fetchMock } = renderSignIn({ [ENDPOINT]: 'never' });

        await clickGoogle();

        const button = await screen.findByRole('button', { name: GOOGLE_SIGN_IN.pending });
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
        await userEvent.click(button);
        expect(callsTo(fetchMock, ENDPOINT)).toHaveLength(1);
    });

    it.each<[string, Record<string, Reply>, string]>([
        ['the server fails', { [ENDPOINT]: [500, { message: 'NullPointerException' }] }, AUTH_ERRORS.generic],
        ['the server cannot be reached', {}, AUTH_ERRORS.network],
    ])('stays on the page and explains when %s', async (_, routes, message) => {
        const { location } = renderSignIn(routes);

        await clickGoogle();

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect(location.href).toBe('http://localhost/signin');
        expect(screen.getByRole('button', { name: GOOGLE_SIGN_IN.label })).toBeEnabled();
    });
});

describe('Google sign-in: from a quote email', () => {
    it.each([
        ['/signin?next=5', '?quoteId=5'],
        ['/signin?error=google&next=5', '?quoteId=5'],
        ['/signin', ''],
        ['/signin?next=abc', ''],
        ['/signin?next=-5', ''],
        ['/signin?next=https://evil.example', ''],
    ])('on %s asks the server with "%s"', async (route, query) => {
        const { fetchMock } = renderSignIn({ [ENDPOINT]: 'never' }, route);

        await clickGoogle();

        expect(new URL(fetchMock.mock.calls[0][0]).search).toBe(query);
    });
});

describe('Google sign-in: after a failed email sign-in', () => {
    it('shows the Google error instead of the old one', async () => {
        renderSignIn({ '/api/auth/login': [401, {}], [ENDPOINT]: [500, {}] });
        await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
        await userEvent.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));
        expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERRORS.invalidCredentials);

        await clickGoogle();

        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(AUTH_ERRORS.generic));
    });
});

describe('Google sign-in: coming back without signing in', () => {
    it('explains that Google sign-in failed', () => {
        renderSignIn({}, '/signin?error=google');
        expect(screen.getByRole('alert')).toHaveTextContent(AUTH_ERRORS.google);
    });

    it.each(['/signin', '/signin?error=other'])('shows no alert on %s', (route) => {
        renderSignIn({}, route);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('replaces the message with the newer email sign-in error', async () => {
        renderSignIn({ '/api/auth/login': [401, {}] }, '/signin?error=google');
        await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com');
        await userEvent.type(screen.getByLabelText('Password'), 'correct-horse');
        await userEvent.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));

        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(AUTH_ERRORS.invalidCredentials));
    });
});
