import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { ME_QUERY_KEY } from '@/components/auth/hooks/use-login';
import { useSendEmailCode, useVerifyEmail } from '@/components/settings/hooks/use-email-verification';
import { SEND_CODE_ENDPOINT, VERIFY_EMAIL_ENDPOINT } from '@/components/settings/constants/settings-constants';
import { createWrapper } from '../utils/render';
import { callsTo, stubFetch } from '../utils/fetch';
import { testUser } from '../utils/user';

const pendingUser = { ...testUser, verified: false };

afterEach(() => vi.unstubAllGlobals());

// What Spring sends for a `void` controller method: 200 with nothing to parse.
const stubEmptyBody = () =>
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.reject(new SyntaxError('Unexpected end of JSON input')),
    })));

describe('useSendEmailCode', () => {
    it('posts without a body: the server takes the address from the session', async () => {
        const fetchMock = stubFetch({ [SEND_CODE_ENDPOINT]: [200] });
        const { result } = renderHook(() => useSendEmailCode(), { wrapper: createWrapper().wrapper });

        act(() => result.current.mutate());

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(callsTo(fetchMock, SEND_CODE_ENDPOINT)).toEqual([['POST', undefined]]);
    });

    it('succeeds on an empty response body', async () => {
        stubEmptyBody();
        const { result } = renderHook(() => useSendEmailCode(), { wrapper: createWrapper().wrapper });

        act(() => result.current.mutate());

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
    });

    it('exposes the status of a refused request', async () => {
        stubFetch({ [SEND_CODE_ENDPOINT]: [429, { message: 'Too many requests' }] });
        const { result } = renderHook(() => useSendEmailCode(), { wrapper: createWrapper().wrapper });

        act(() => result.current.mutate());

        await waitFor(() => expect(result.current.error?.status).toBe(429));
    });
});

describe('useVerifyEmail', () => {
    const renderVerify = (user: typeof testUser | null | undefined = pendingUser, client?: QueryClient) => {
        const context = createWrapper({ client });
        if (user !== undefined) context.client.setQueryData(ME_QUERY_KEY, user);
        return { client: context.client, ...renderHook(() => useVerifyEmail(), { wrapper: context.wrapper }) };
    };

    it('posts the code as a string, keeping leading zeros', async () => {
        const fetchMock = stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [200] });
        const { result } = renderVerify();

        act(() => result.current.mutate('000042'));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(callsTo(fetchMock, VERIFY_EMAIL_ENDPOINT)).toEqual([['POST', { code: '000042' }]]);
    });

    it('marks the cached user verified and leaves every other field alone', async () => {
        stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [200] });
        const { result, client } = renderVerify();

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toEqual({ ...pendingUser, verified: true }));
    });

    it('puts a new object in the cache, or React would not re-render', async () => {
        stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [200] });
        const { result, client } = renderVerify();

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(client.getQueryData(ME_QUERY_KEY)).not.toBe(pendingUser);
        expect(pendingUser.verified).toBe(false);
    });

    it('succeeds on an empty response body', async () => {
        stubEmptyBody();
        const { result, client } = renderVerify();

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(client.getQueryData(ME_QUERY_KEY)).toMatchObject({ verified: true }));
    });

    it('does not sign anyone in if the user logged out before the reply', async () => {
        stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [200] });
        const { result, client } = renderVerify(null);

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(client.getQueryData(ME_QUERY_KEY)).toBeNull();
    });

    it.each([400, 401, 403, 429, 500])('leaves the user unverified on a %i', async (status) => {
        stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [status, { message: 'Nope' }] });
        const { result, client } = renderVerify();

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(result.current.error?.status).toBe(status));
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(pendingUser);
    });

    // React Query's real defaults here: the shared test client turns retries off and would hide a `retry` on the hook.
    it('never retries by itself: each request uses up one of the user\'s attempts', async () => {
        const fetchMock = stubFetch({ [VERIFY_EMAIL_ENDPOINT]: [403] });
        const { result } = renderVerify(pendingUser, new QueryClient());

        act(() => result.current.mutate('123456'));

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(callsTo(fetchMock, VERIFY_EMAIL_ENDPOINT)).toHaveLength(1);
    });
});
