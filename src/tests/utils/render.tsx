import type { ReactElement, ReactNode } from 'react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, type MemoryRouterProps } from 'react-router';

// A fresh client per render keeps query and mutation state from leaking between tests.
export function createTestClient() {
    return new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
}

interface ProviderOptions {
    /** Starting URL for the in-memory router, or a location object to give it `state` too. */
    route?: NonNullable<MemoryRouterProps['initialEntries']>[number];
    /** Pass one in to seed or inspect the cache from the test. */
    client?: QueryClient;
}

function Providers({ route = '/', client, children }: ProviderOptions & { client: QueryClient; children: ReactNode }) {
    return (
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </QueryClientProvider>
    );
}

export function renderWithProviders(ui: ReactElement, { route, client = createTestClient() }: ProviderOptions = {}) {
    return { client, ...render(<Providers route={route} client={client}>{ui}</Providers>) };
}

// Same providers as a renderHook wrapper.
export function createWrapper({ route, client = createTestClient() }: ProviderOptions = {}) {
    return {
        client,
        wrapper: ({ children }: { children: ReactNode }) => <Providers route={route} client={client}>{children}</Providers>,
    };
}
