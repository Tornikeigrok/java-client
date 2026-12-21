import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { QueryClient } from '@tanstack/react-query';
import { RequireAuth } from '@/components/auth/require-auth';
import { ME_QUERY_KEY } from '@/components/auth/hooks/use-login';
import { createTestClient, renderWithProviders } from '../utils/render';
import { stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

const renderGuarded = ({ validate, cached, client = createTestClient() }: { validate: Reply | undefined; cached?: unknown; client?: QueryClient }) => {
    stubFetch(validate ? { '/api/auth/validate': validate } : {});
    if (cached !== undefined) client.setQueryData(ME_QUERY_KEY, cached);

    renderWithProviders(
        <Routes>
            <Route element={<RequireAuth />}>
                <Route path='/dashboard' element={<p>Dashboard content</p>} />
            </Route>
            <Route path='/signin' element={<p>Sign-in page</p>} />
        </Routes>,
        { route: '/dashboard', client },
    );
};

afterEach(() => vi.unstubAllGlobals());

describe('RequireAuth', () => {
    it('shows a spinner while checking the session', () => {
        renderGuarded({ validate: 'never' });

        expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
        expect(screen.queryByText('Dashboard content')).not.toBeInTheDocument();
        expect(screen.queryByText('Sign-in page')).not.toBeInTheDocument();
    });

    it('renders the protected page for a valid session', async () => {
        renderGuarded({ validate: [200, testUser] });

        expect(await screen.findByText('Dashboard content')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('redirects to sign-in when the session is rejected', async () => {
        renderGuarded({ validate: [401, { message: 'Unauthorized' }] });

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(screen.queryByText('Dashboard content')).not.toBeInTheDocument();
    });

    it('redirects a logged-out user at once, without retrying the session check', async () => {
        // Real React Query defaults: without `retry: false` on useMe this sits on the spinner for ~7s.
        renderGuarded({ validate: [401, { message: 'Unauthorized' }], client: new QueryClient() });

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
    });

    it('redirects to sign-in when the server cannot be reached', async () => {
        renderGuarded({ validate: undefined });

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
    });

    it('lets a just-signed-in user straight through, with no spinner', () => {
        // Login and register put the user in the cache before navigating here.
        renderGuarded({ validate: 'never', cached: testUser });

        expect(screen.getByText('Dashboard content')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('redirects right after logout, which caches null for the user', () => {
        renderGuarded({ validate: 'never', cached: null });

        expect(screen.getByText('Sign-in page')).toBeInTheDocument();
    });
});
