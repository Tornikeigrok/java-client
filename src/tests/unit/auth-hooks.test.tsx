import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { useLocation, useNavigationType } from 'react-router';
import {
    ME_QUERY_KEY,
    signedInRoute,
    useLogin,
    useLogout,
    useMe,
    useRegister,
} from '@/components/auth/hooks/use-login';
import { LOGOUT_ENDPOINT } from '@/components/dashboard/constants/dashboard-header-constants';
import { reconnect, returnToTab } from '../utils/focus';
import { createWrapper } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

// Renders a hook together with the router state, so tests can see where it navigated and how.
const renderAuthHook = <T,>(useHook: () => T, route = '/signin') => {
    const { client, wrapper } = createWrapper({ route });
    const view = renderHook(
        () => ({ hook: useHook(), path: useLocation().pathname, navigation: useNavigationType() }),
        { wrapper },
    );
    return { client, ...view };
};

afterEach(() => vi.unstubAllGlobals());

const loginBody = { email: 'jane@example.com', password: 'correct-horse' };
const registerBody = { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com', password: 'correct-horse' };

describe.each([
    { name: 'useLogin', useHook: useLogin, endpoint: '/api/auth/login', body: loginBody },
    { name: 'useRegister', useHook: useRegister as unknown as typeof useLogin, endpoint: '/api/auth/register', body: registerBody },
] as const)('$name', ({ useHook, endpoint, body }) => {
    it('posts the details to its endpoint', async () => {
        const fetchMock = stubFetch({ [endpoint]: [200, testUser] });
        const { result } = renderAuthHook(useHook);

        act(() => result.current.hook.mutate(body as never));

        await waitFor(() => expect(result.current.hook.isSuccess).toBe(true));
        expect(callsTo(fetchMock, endpoint)).toEqual([['POST', body]]);
    });

    it('caches the returned user, so the dashboard opens without re-checking the session', async () => {
        stubFetch({ [endpoint]: [200, testUser] });
        const { result, client } = renderAuthHook(useHook);

        act(() => result.current.hook.mutate(body as never));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toEqual(testUser));
    });

    it('replaces the sign-in page with the dashboard, so Back does not return to the form', async () => {
        stubFetch({ [endpoint]: [200, testUser] });
        const { result } = renderAuthHook(useHook);

        act(() => result.current.hook.mutate(body as never));

        await waitFor(() => expect(result.current.path).toBe('/dashboard'));
        expect(result.current.navigation).toBe('REPLACE');
    });

    it('stays put and caches nothing when the request fails', async () => {
        stubFetch({ [endpoint]: [401, { message: 'Invalid credentials' }] });
        const { result, client } = renderAuthHook(useHook);

        act(() => result.current.hook.mutate(body as never));

        await waitFor(() => expect(result.current.hook.isError).toBe(true));
        expect(result.current.path).toBe('/signin');
        expect(client.getQueryData(ME_QUERY_KEY)).toBeUndefined();
    });
});

describe('useMe', () => {
    it('loads the signed-in user from the validate endpoint', async () => {
        const fetchMock = stubFetch({ '/api/auth/validate': [200, testUser] });
        const { result } = renderAuthHook(useMe, '/dashboard');

        await waitFor(() => expect(result.current.hook.data).toEqual(testUser));
        expect(callsTo(fetchMock, '/api/auth/validate')).toEqual([['GET', undefined]]);
    });

    it('errors with no user when the session is invalid', async () => {
        stubFetch({ '/api/auth/validate': [401, { message: 'Unauthorized' }] });
        const { result } = renderAuthHook(useMe, '/dashboard');

        await waitFor(() => expect(result.current.hook.isError).toBe(true));
        expect(result.current.hook.data).toBeUndefined();
    });

    // These use a client with React Query's real defaults (3 retries with backoff). The shared test
    // client turns retries off globally, which would hide a missing `retry: false` on useMe.
    it('gives up after one rejected session check instead of retrying', async () => {
        const fetchMock = stubFetch({ '/api/auth/validate': [401, { message: 'Unauthorized' }] });
        const { wrapper } = createWrapper({ route: '/dashboard', client: new QueryClient() });

        const { result } = renderHook(() => useMe(), { wrapper });

        // With retries on, the query would still be waiting out its 1s backoff here, not failed.
        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.failureCount).toBe(1);
        expect(callsTo(fetchMock, '/api/auth/validate')).toHaveLength(1);
    });

    it('does not retry an unreachable server either', async () => {
        const fetchMock = stubFetch({});
        const { wrapper } = createWrapper({ route: '/dashboard', client: new QueryClient() });

        const { result } = renderHook(() => useMe(), { wrapper });

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('shares its cache with login, so a signed-in user is available at once', () => {
        stubFetch({ '/api/auth/validate': 'never' });
        const { client, wrapper } = createWrapper({ route: '/dashboard' });
        client.setQueryData(ME_QUERY_KEY, testUser);

        const { result } = renderHook(() => useMe(), { wrapper });

        expect(result.current.data).toEqual(testUser);
    });

    describe.each([
        ['coming back to the tab', returnToTab],
        ['reconnecting', reconnect],
    ])('on %s', (_, comeBack) => {
        it('does not ask again once the server said signed out', async () => {
            const fetchMock = stubFetch({ '/api/auth/validate': [401, {}] });
            const { result } = renderAuthHook(useMe, '/contact');
            await waitFor(() => expect(result.current.hook.isError).toBe(true));
            await comeBack();

            expect(result.current.hook.isError).toBe(true);
            expect(callsTo(fetchMock, '/api/auth/validate')).toHaveLength(1);
        });

        it('checks a signed-in user again', async () => {
            const fetchMock = stubFetch({ '/api/auth/validate': [200, testUser] });
            const { result } = renderAuthHook(useMe, '/dashboard');
            await waitFor(() => expect(result.current.hook.isSuccess).toBe(true));
            await comeBack();

            await waitFor(() => expect(callsTo(fetchMock, '/api/auth/validate')).toHaveLength(2));
        });

        it('tries again when the server could not be reached', async () => {
            const routes: Record<string, Reply> = {};
            stubFetch(routes);
            const { result } = renderAuthHook(useMe, '/dashboard');
            await waitFor(() => expect(result.current.hook.isError).toBe(true));
            routes['/api/auth/validate'] = [200, testUser];
            await comeBack();

            await waitFor(() => expect(result.current.hook.data).toEqual(testUser));
        });
    });
});

describe('useLogout', () => {
    const renderSignedIn = () => {
        const view = renderAuthHook(useLogout, '/dashboard');
        view.client.setQueryData(ME_QUERY_KEY, testUser);
        return view;
    };

    it('posts to the logout endpoint', async () => {
        const fetchMock = stubFetch({ [LOGOUT_ENDPOINT]: [200, {}] });
        const { result } = renderSignedIn();

        act(() => result.current.hook.mutate());

        await waitFor(() => expect(result.current.hook.isSuccess).toBe(true));
        expect(callsTo(fetchMock, LOGOUT_ENDPOINT)).toEqual([['POST', undefined]]);
    });

    it('clears the cached user and replaces the page with sign-in', async () => {
        stubFetch({ [LOGOUT_ENDPOINT]: [200, {}] });
        const { result, client } = renderSignedIn();

        act(() => result.current.hook.mutate());

        await waitFor(() => expect(result.current.path).toBe('/signin'));
        expect(result.current.navigation).toBe('REPLACE');
        expect(client.getQueryData(ME_QUERY_KEY)).toBeNull();
    });

    it('keeps the user signed in when logout fails', async () => {
        stubFetch({ [LOGOUT_ENDPOINT]: [500, { message: 'Server error' }] });
        const { result, client } = renderSignedIn();

        act(() => result.current.hook.mutate());

        await waitFor(() => expect(result.current.hook.isError).toBe(true));
        expect(result.current.path).toBe('/dashboard');
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(testUser);
    });
});

describe('signedInRoute', () => {
    it('opens the quote for a valid id', () => {
        expect(signedInRoute(5)).toBe('/dashboard/quotes/5');
    });

    // A missing ?next= arrives as Number(null), which is 0; ?next=abc arrives as NaN.
    it.each([undefined, 0, NaN, -5, 1.5, Infinity])('falls back to the dashboard for %s', (quoteId) => {
        expect(signedInRoute(quoteId)).toBe('/dashboard');
    });
});

describe('useLogin from a quote email', () => {
    it('opens the quote, and Back does not return to the form', async () => {
        stubFetch({ '/api/auth/login': [200, testUser] });
        const { result } = renderAuthHook(() => useLogin(5));

        act(() => result.current.hook.mutate(loginBody));

        await waitFor(() => expect(result.current.path).toBe('/dashboard/quotes/5'));
        expect(result.current.navigation).toBe('REPLACE');
    });
});
