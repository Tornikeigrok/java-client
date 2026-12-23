import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { Login } from '@/components/auth/login';
import { RequireAuth } from '@/components/auth/require-auth';
import { LOGIN_RIGHT } from '@/components/auth/constants/auth-constants';
import { ME_QUERY_KEY } from '@/components/auth/hooks/use-login';
import { createTestClient, renderWithProviders } from '../utils/render';
import { stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

afterEach(() => vi.unstubAllGlobals());

describe('Login page', () => {
    beforeEach(() => {
        stubFetch({ '/api/auth/validate': [401, {}] });
        renderWithProviders(<Login />);
    });

    it('renders the side panel and the form inside one main area', () => {
        const main = within(screen.getByRole('main'));
        expect(main.getByRole('complementary')).toBeInTheDocument();
        expect(main.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
});

// The real sign-in page and guard together; only fetch is mocked.
const renderApp = (route: string, validate: Reply, cached?: unknown) => {
    stubFetch({ '/api/auth/validate': validate, '/api/auth/login': [200, testUser] });
    const client = createTestClient();
    if (cached !== undefined) client.setQueryData(ME_QUERY_KEY, cached);
    renderWithProviders(
        <Routes>
            <Route path='/signin' element={<Login />} />
            <Route element={<RequireAuth />}>
                <Route path='/dashboard' element={<p>Dashboard</p>} />
                <Route path='/dashboard/quotes/5' element={<p>Quote 5</p>} />
                <Route path='/dashboard/quotes/:quoteId' element={<p>Wrong quote</p>} />
            </Route>
        </Routes>,
        { route, client },
    );
};

describe('Login page: already signed in', () => {
    it.each([
        ['/signin', 'Dashboard'],
        ['/signin?next=5', 'Quote 5'],
        ['/signin?next=abc', 'Dashboard'],
        // Only quote ids are accepted, so a crafted link cannot send anyone to another site.
        ['/signin?next=https://evil.example', 'Dashboard'],
    ])('skips the form: %s opens %s', async (route, page) => {
        renderApp(route, [200, testUser]);

        expect(await screen.findByText(page)).toBeInTheDocument();
        expect(screen.queryByRole('main')).not.toBeInTheDocument();
    });

    it('shows the form after logging out, which caches null for the user', () => {
        renderApp('/signin', 'never', null);
        expect(screen.getByRole('main')).toBeInTheDocument();
    });
});

describe('Login page: signing in', () => {
    it('shows the form straight away while the session is being checked', () => {
        renderApp('/signin', 'never');
        expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it.each([
        ['/signin', 'Dashboard'],
        ['/signin?next=5', 'Quote 5'],
    ])('goes from %s to %s once signed in', async (route, page) => {
        renderApp(route, [401, {}]);
        const user = userEvent.setup();
        await user.type(screen.getByLabelText('Email'), 'jane@example.com');
        await user.type(screen.getByLabelText('Password'), 'correct-horse');
        await user.click(screen.getByRole('button', { name: LOGIN_RIGHT.submit }));

        expect(await screen.findByText(page)).toBeInTheDocument();
    });
});
