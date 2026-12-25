import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { QueryClient } from '@tanstack/react-query';
import { RequireAuth } from '@/components/auth/require-auth';
import { ME_QUERY_KEY } from '@/components/auth/hooks/use-login';
import { createTestClient, renderWithProviders } from '../utils/render';
import { stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

// Shows the query string too, so tests can see what was passed on.
const SignIn = () => <p>{`Sign-in page${useLocation().search}`}</p>;

const renderGuarded = ({ validate, cached, client = createTestClient(), route = '/dashboard' }: { validate: Reply | undefined; cached?: unknown; client?: QueryClient; route?: string }) => {
    stubFetch(validate ? { '/api/auth/validate': validate } : {});
    if (cached !== undefined) client.setQueryData(ME_QUERY_KEY, cached);

    renderWithProviders(
        <Routes>
            <Route element={<RequireAuth />}>
                <Route path='/dashboard' element={<p>Dashboard content</p>} />
                <Route path='/dashboard/quotes/:quoteId' element={<p>Quote content</p>} />
                <Route path='/dashboard/quotes/booking/:bookingId' element={<p>Booking quote content</p>} />
            </Route>
            <Route path='/signin' element={<SignIn />} />
        </Routes>,
        { route, client },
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

describe('RequireAuth: quote links from an email', () => {
    it('remembers which quote a signed-out customer was opening', async () => {
        renderGuarded({ validate: [401, {}], route: '/dashboard/quotes/5' });
        expect(await screen.findByText('Sign-in page?next=5')).toBeInTheDocument();
    });

    it('opens the quote directly for a signed-in customer', async () => {
        renderGuarded({ validate: [200, testUser], route: '/dashboard/quotes/5' });
        expect(await screen.findByText('Quote content')).toBeInTheDocument();
    });
});

describe('RequireAuth: quote links from a visit', () => {
    it('opens the quote for a signed-in customer', async () => {
        renderGuarded({ validate: [200, testUser], route: '/dashboard/quotes/booking/7' });
        expect(await screen.findByText('Booking quote content')).toBeInTheDocument();
    });

    // ?next= is read as a quote's id, so passing the booking's would open someone else's or none.
    it('does not pass the booking id on as a quote id', async () => {
        renderGuarded({ validate: [401, {}], route: '/dashboard/quotes/booking/7' });
        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
    });
});
