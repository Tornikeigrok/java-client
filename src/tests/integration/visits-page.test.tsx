import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { RequireAuth } from '@/components/auth/require-auth';
import { DashboardHeader } from '@/components/dashboard/components/dashboard-header';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { BOOK_LINK, INDEX_COPY, VISITS_HEADING } from '@/components/visits/constants/visits-constants';
import { Visits } from '@/components/visits/visits';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const BOOKINGS = '/api/bookings';
const PAGE_TITLE = `${VISITS_HEADING.title} ${VISITS_HEADING.accent}`;

const bookings: Booking[] = [
    { id: 1, date: '2027-01-05', time: '14:00:00', status: 'REQUESTED', customerNote: null, rooms: [{ name: 'Pantry', imageUrls: [] }] },
    { id: 2, date: '2026-12-28', time: '09:00:00', status: 'CONFIRMED', customerNote: null, rooms: [{ name: 'Kitchen', imageUrls: [] }] },
];

const CurrentUrl = () => {
    const { pathname, search } = useLocation();
    return <output data-testid='url'>{pathname + search}</output>;
};

const renderApp = ({ validate = [200, testUser], route = '/dashboard/visits' }: { validate?: Reply; route?: string } = {}) => {
    const fetchMock = stubFetch({ '/api/auth/validate': validate, [BOOKINGS]: [200, bookings] });
    renderWithProviders(
        <>
            <CurrentUrl />
            <Routes>
                <Route element={<RequireAuth />}>
                    <Route element={<DashboardHeader />}>
                        <Route path='/dashboard' element={<p>Dashboard home</p>} />
                        <Route path='/dashboard/visits' element={<Visits />} />
                    </Route>
                </Route>
                <Route path='/signin' element={<p>Sign-in page</p>} />
            </Routes>
        </>,
        { route },
    );
    return fetchMock;
};

const nav = () => within(screen.getByRole('navigation', { name: 'Dashboard' }));

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('Visits page in the app', () => {
    it('opens from the header nav and becomes the current page', async () => {
        renderApp({ route: '/dashboard' });
        await screen.findByText('Dashboard home');
        await userEvent.click(nav().getByRole('link', { name: 'Visits' }));

        expect(await screen.findByRole('heading', { level: 1, name: PAGE_TITLE })).toBeInTheDocument();
        expect(nav().getByRole('link', { name: 'Visits' })).toHaveAttribute('aria-current', 'page');
        expect(nav().getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    });

    it('agrees with the header on which visit is next, from a single request', async () => {
        const fetchMock = renderApp();
        const page = within(await screen.findByRole('main'));
        const [next] = await page.findAllByRole('article');

        expect(next.querySelector('time')).toHaveAttribute('datetime', '2026-12-28T09:00:00');
        expect(await screen.findByRole('link', { name: /^Next visit/ })).toHaveTextContent('Mon, Dec 28');
        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(1);
    });

    it('keeps the chosen visit in the address, on the same page and from the same request', async () => {
        const fetchMock = renderApp();
        const index = within(await screen.findByRole('navigation', { name: INDEX_COPY.label }));
        await userEvent.click(index.getByRole('link', { name: /Pantry/ }));

        expect(screen.getByTestId('url')).toHaveTextContent('/dashboard/visits?visit=1');
        expect(screen.getByRole('article', { name: 'Tuesday, January 5' })).toBeInTheDocument();
        expect(nav().getByRole('link', { name: 'Visits' })).toHaveAttribute('aria-current', 'page');
        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(1);
    });

    it('goes back to the dashboard to find another day', async () => {
        renderApp();
        await userEvent.click(await screen.findByRole('link', { name: BOOK_LINK.label }));

        expect(await screen.findByText('Dashboard home')).toBeInTheDocument();
    });

    it('sends a signed-out visitor to sign-in without asking for any visits', async () => {
        const fetchMock = renderApp({ validate: [401, { message: 'Unauthorized' }] });

        expect(await screen.findByText('Sign-in page')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1, name: PAGE_TITLE })).not.toBeInTheDocument();
        expect(callsTo(fetchMock, BOOKINGS)).toEqual([]);
    });
});
