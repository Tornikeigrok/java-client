// Fetch stub that answers by URL path, for components that make more than one kind of request.
export type Reply = [status: number, body?: unknown] | 'never';

export const fakeResponse = (status: number, body: unknown = {}) => ({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
});

/**
 * `routes` is read on every call, so a test can change a reply after rendering.
 * 'never' leaves the request pending forever. An unlisted path rejects like a network failure,
 * so an unexpected request can't pass silently.
 */
export function stubFetch(routes: Record<string, Reply>) {
    const fetchMock = vi.fn((url: string) => {
        const reply = routes[new URL(url).pathname];
        if (reply === 'never') return new Promise(() => {});
        if (!reply) return Promise.reject(new TypeError(`Unmocked request: ${url}`));
        return Promise.resolve(fakeResponse(...reply));
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
}

// Every call made to `path`, as [method, parsed body]. A FormData body comes back as it is.
export const callsTo = (fetchMock: ReturnType<typeof stubFetch>, path: string) =>
    fetchMock.mock.calls
        .filter(([url]) => new URL(url).pathname === path)
        .map((call) => {
            const init = (call as unknown[])[1] as RequestInit;
            const body = init.body instanceof FormData || !init.body ? init.body ?? undefined : JSON.parse(init.body as string);
            return [init.method, body];
        });
