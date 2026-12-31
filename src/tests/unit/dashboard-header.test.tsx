import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { DashboardHeader } from '@/components/dashboard/components/dashboard-header';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import {
    BOOKING_ROUTES,
    BOOK_VISIT_ROUTE,
    DASHBOARD_HOME_ROUTE,
    LOGOUT_ENDPOINT,
    accountMenuLinks,
    dashboardNavLinks,
} from '@/components/dashboard/constants/dashboard-header-constants';
import { createTestClient, renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { scrollToY } from '../utils/scroll';
import { setMobile } from '../utils/viewport';
import { testUser } from '../utils/user';

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

// Renders the header the way the app does: the user is already cached (RequireAuth waited for it),
// and /api/auth/validate keeps answering with the same user when useMe refetches.
const renderHeader = ({ route = '/dashboard', user = testUser }: { route?: string; user?: SignInResponse } = {}) => {
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);

    renderWithProviders(
        <Routes>
            <Route path='/dashboard/*' element={<DashboardHeader />} />
            <Route path='/signin' element={<p>Sign-in page</p>} />
        </Routes>,
        { route, client },
    );
    return client;
};

// Grab the trigger before opening: while the menu is open, Radix hides the rest of the page
// from screen readers (aria-hidden), so getByRole can't find it anymore.
const openAccountMenu = async () => {
    const user = userEvent.setup();
    const trigger = screen.getByRole('button', { name: 'Account menu' });
    await user.click(trigger);
    return { user, trigger, menu: within(screen.getByRole('menu')) };
};

// Menu item names include their description, so match the label at the start.
const startsWith = (label: string) => new RegExp(`^${label}`);

beforeEach(() => {
    routes = { [LOGOUT_ENDPOINT]: [200, {}] };
    fetchMock = stubFetch(routes);
});

afterEach(() => vi.unstubAllGlobals());

describe('DashboardHeader: loading', () => {
    it('renders nothing until the user is known', () => {
        routes['/api/auth/validate'] = 'never';
        renderWithProviders(<DashboardHeader />, { route: '/dashboard' });

        expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    });
});

describe('DashboardHeader (desktop)', () => {
    it('links the logo to the dashboard', () => {
        renderHeader();
        expect(screen.getByRole('link', { name: `${BRAND_NAME} dashboard` })).toHaveAttribute('href', '/dashboard');
    });

    it('shows the brand name with no dot after it', () => {
        renderHeader();
        const logo = screen.getByRole('link', { name: `${BRAND_NAME} dashboard` });
        expect(logo).toHaveTextContent(new RegExp(`^${BRAND_NAME}$`));
        expect(logo.querySelector('.rounded-full')).not.toBeInTheDocument();
    });

    it('shows every section in the nav, in order', () => {
        renderHeader();
        const nav = within(screen.getByRole('navigation', { name: 'Dashboard' }));

        expect(nav.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual(
            dashboardNavLinks.map((link) => [link.label, link.to]),
        );
    });

    it('marks only the current section as the current page', () => {
        renderHeader({ route: '/dashboard/settings' });
        const nav = within(screen.getByRole('navigation', { name: 'Dashboard' }));

        expect(nav.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
        expect(nav.getByRole('link', { name: 'Visits' })).not.toHaveAttribute('aria-current');
    });

    it('does not mark Overview on a sub-page, even though every section lives under /dashboard', () => {
        renderHeader({ route: '/dashboard/visits' });
        expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    });

    it('marks Overview on the dashboard home', () => {
        renderHeader({ route: '/dashboard' });
        expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
    });

    // The API sends the latest visit first.
    it('shows the soonest visit still to come, and links to the visits', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
        routes['/api/bookings'] = [200, [
            { id: 1, date: '2027-01-05', time: '14:00:00', status: 'REQUESTED', customerNote: null, rooms: [] },
            { id: 2, date: '2026-12-28', time: '09:00:00', status: 'CONFIRMED', customerNote: null, rooms: [] },
            { id: 3, date: '2026-12-24', time: '09:00:00', status: 'CANCELLED', customerNote: null, rooms: [] },
            { id: 4, date: '2026-12-01', time: '09:00:00', status: 'REQUESTED', customerNote: null, rooms: [] },
        ]];
        renderHeader({ route: '/dashboard/visits' });

        const link = await screen.findByRole('link', { name: /^Next visit/ });
        expect(link).toHaveTextContent('Mon, Dec 28');
        expect(link).toHaveAttribute('href', '/dashboard#visits');
        vi.useRealTimers();
    });

    it('leads to the calendar when no visit is coming up', async () => {
        routes['/api/bookings'] = [200, []];
        renderHeader({ route: '/dashboard/visits' });
        expect(await screen.findByRole('link', { name: 'Find a day' })).toHaveAttribute('href', '/dashboard#calendar');
    });

    // Following it halfway through a booking would throw away the chosen time, rooms and photos.
    it.each(BOOKING_ROUTES)('leaves the next visit out while booking: %s', async (route) => {
        routes['/api/bookings'] = [200, []];
        const client = renderHeader({ route });
        await act(() => client.fetchQuery({ queryKey: ['/api/bookings'], queryFn: () => [] }));

        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /^(Next visit|Find a day)/ })).not.toBeInTheDocument();
    });

    it('leaves the next visit to the card on the dashboard home', async () => {
        routes['/api/bookings'] = [200, []];
        const client = renderHeader({ route: DASHBOARD_HOME_ROUTE });
        await act(() => client.fetchQuery({ queryKey: ['/api/bookings'], queryFn: () => [] }));

        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /^(Next visit|Find a day)/ })).not.toBeInTheDocument();
    });

    it("shows the user's first name and initials on the account button", () => {
        renderHeader({ user: { ...testUser, firstName: 'jane', lastName: 'doe' } });
        const trigger = screen.getByRole('button', { name: 'Account menu' });

        expect(within(trigger).getByText('jane')).toBeInTheDocument();
        expect(within(trigger).getByText('JD')).toBeInTheDocument();
    });
});

describe('DashboardHeader (desktop): nav highlight', () => {
    // The first decorative span is the cursor highlight, the second the active-page marker.
    const highlights = () => {
        const nav = screen.getByRole('navigation', { name: 'Dashboard' });
        const [hover, marker] = nav.querySelectorAll(':scope > span[aria-hidden="true"]');
        return { nav, hover, marker };
    };

    it('shows the cursor highlight while hovering a link and hides it on leaving the nav', () => {
        renderHeader();
        const { nav, hover } = highlights();
        expect(hover).toHaveClass('opacity-0');

        fireEvent.mouseEnter(screen.getByRole('link', { name: 'Visits' }));
        expect(hover).toHaveClass('opacity-100');

        fireEvent.mouseLeave(nav);
        expect(hover).toHaveClass('opacity-0');
    });

    it('follows keyboard focus too', async () => {
        renderHeader();
        const { hover } = highlights();

        act(() => screen.getByRole('link', { name: 'Settings' }).focus());
        expect(hover).toHaveClass('opacity-100');

        act(() => screen.getByRole('link', { name: 'Settings' }).blur());
        expect(hover).toHaveClass('opacity-0');
    });

    it('shows the active marker on a section page', () => {
        renderHeader({ route: '/dashboard/visits' });
        expect(highlights().marker).toHaveClass('opacity-100');
    });

    it('hides the active marker on a page that is not in the nav', () => {
        renderHeader({ route: '/dashboard/somewhere-else' });
        expect(highlights().marker).toHaveClass('opacity-0');
    });
});

describe('DashboardHeader (desktop): account menu', () => {
    it('starts closed', () => {
        renderHeader();
        expect(screen.getByRole('button', { name: 'Account menu' })).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it("shows the user's name, email and a time-aware greeting", async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 0, 1, 15, 0));
        renderHeader();

        const { trigger, menu } = await openAccountMenu();

        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(menu.getByText('Jane Doe')).toBeInTheDocument();
        expect(menu.getByText('jane@example.com')).toBeInTheDocument();
        expect(menu.getByText('Good afternoon')).toBeInTheDocument();
        vi.useRealTimers();
    });

    it('says the account is verified', async () => {
        renderHeader({ user: { ...testUser, verified: true } });
        const { menu } = await openAccountMenu();

        expect(menu.getByText('Verified account')).toBeInTheDocument();
        expect(menu.queryByText('Verify your email to book visits')).not.toBeInTheDocument();
    });

    it('asks an unverified user to verify their email', async () => {
        renderHeader({ user: { ...testUser, verified: false } });
        const { menu } = await openAccountMenu();

        expect(menu.getByText('Verify your email to book visits')).toBeInTheDocument();
        expect(menu.queryByText('Verified account')).not.toBeInTheDocument();
    });

    it('links to Settings only, since the rest is in the nav', async () => {
        renderHeader();
        const { menu } = await openAccountMenu();

        const links = menu.getAllByRole('menuitem').filter((item) => item.tagName === 'A');
        expect(links.map((link) => link.getAttribute('href'))).toEqual(accountMenuLinks.map((link) => link.to));
        expect(menu.queryByRole('menuitem', { name: startsWith('Overview') })).not.toBeInTheDocument();
        expect(menu.queryByRole('menuitem', { name: startsWith('Book a visit') })).not.toBeInTheDocument();
    });
});

describe('DashboardHeader: log out', () => {
    it('posts to the logout endpoint, clears the cached user and goes to sign-in', async () => {
        const client = renderHeader();
        const { user, menu } = await openAccountMenu();

        await user.click(menu.getByRole('menuitem', { name: 'Log out' }));

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(callsTo(fetchMock, LOGOUT_ENDPOINT)).toEqual([['POST', undefined]]);
        expect(client.getQueryData(ME_QUERY_KEY)).toBeNull();
    });

    it('keeps the user signed in when the server refuses to log out', async () => {
        routes[LOGOUT_ENDPOINT] = [500, { message: 'Server error' }];
        const client = renderHeader();
        const { user, menu } = await openAccountMenu();

        await user.click(menu.getByRole('menuitem', { name: 'Log out' }));

        await waitFor(() => expect(client.getMutationCache().getAll()[0]?.state.status).toBe('error'));
        expect(screen.queryByText('Sign-in page')).not.toBeInTheDocument();
        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(client.getQueryData(ME_QUERY_KEY)).toEqual(testUser);
    });
});

describe('DashboardHeader: scrolling', () => {
    it('turns to frosted glass once scrolled', () => {
        renderHeader();
        const header = screen.getByRole('banner');
        expect(header).toHaveClass('bg-transparent');

        scrollToY(40);

        expect(header).toHaveClass('backdrop-blur-xl');
        expect(header).not.toHaveClass('bg-transparent');
    });

    it('stays pinned while scrolling down, far past the top', () => {
        renderHeader();
        const header = screen.getByRole('banner');

        scrollToY(600);
        scrollToY(2400);

        expect(header).toHaveClass('fixed', 'top-0');
        expect(header).not.toHaveClass('-translate-y-full');
    });
});

describe('DashboardHeader (mobile)', () => {
    beforeEach(() => setMobile(true));

    it('drops the nav bar, the next visit and the name, keeping logo and avatar', () => {
        renderHeader();

        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /^(Next visit|Find a day)/ })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: `${BRAND_NAME} dashboard` })).toBeInTheDocument();

        const trigger = screen.getByRole('button', { name: 'Account menu' });
        expect(within(trigger).queryByText('Jane')).not.toBeInTheDocument();
        expect(within(trigger).getByText('JD')).toBeInTheDocument();
    });

    it('puts every section, booking and log out in the menu', async () => {
        renderHeader();
        const { menu } = await openAccountMenu();

        for (const link of dashboardNavLinks) {
            expect(menu.getByRole('menuitem', { name: startsWith(link.label) })).toHaveAttribute('href', link.to);
        }
        expect(menu.getByRole('menuitem', { name: startsWith('Book a visit') })).toHaveAttribute('href', BOOK_VISIT_ROUTE);
        expect(menu.getByRole('menuitem', { name: 'Log out' })).toBeInTheDocument();
    });

    it('marks the current section in the menu', async () => {
        renderHeader({ route: '/dashboard/visits' });
        const { menu } = await openAccountMenu();

        expect(menu.getByRole('menuitem', { name: startsWith('Visits') })).toHaveAttribute('aria-current', 'page');
        expect(menu.getByRole('menuitem', { name: startsWith('Overview') })).not.toHaveAttribute('aria-current');
    });

    it('logs out from the menu', async () => {
        renderHeader();
        const { user, menu } = await openAccountMenu();

        await user.click(menu.getByRole('menuitem', { name: 'Log out' }));

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
    });

    it('switches layouts when the viewport crosses the breakpoint', () => {
        renderHeader();
        expect(screen.queryByRole('navigation', { name: 'Dashboard' })).not.toBeInTheDocument();

        act(() => setMobile(false));

        expect(screen.getByRole('navigation', { name: 'Dashboard' })).toBeInTheDocument();
    });
});
