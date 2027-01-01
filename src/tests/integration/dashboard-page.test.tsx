import { Suspense } from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { BOOKINGS_COPY } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { DASHBOARD_META, dashboardNavLinks } from '@/components/dashboard/constants/dashboard-header-constants';
import { FEEDBACK_COPY } from '@/components/settings/constants/feedback-constants';
import { VISIT_CARD_COPY } from '@/components/dashboard/constants/dashboard-visit-card-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { VISITS_HEADING } from '@/components/visits/constants/visits-constants';
import { PAGE_META } from '@/constants/page-meta';
import { callsTo, stubFetch } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';
import { testUser } from '../utils/user';

const BOOKINGS = '/api/bookings';

const bookings: Booking[] = [
    { id: 1, date: '2027-01-05', time: '14:00:00', status: 'REQUESTED', customerNote: null, rooms: [{ name: 'Pantry', imageUrls: [] }] },
    { id: 2, date: '2026-12-29', time: '09:00:00', status: 'CONFIRMED', customerNote: null, rooms: [{ name: 'Kitchen', imageUrls: [] }] },
];

const renderDashboard = () => {
    const fetchMock = stubFetch({
        '/api/auth/validate': [200, testUser],
        [AVAILABILITY_ENDPOINT]: [200, [{ date: '2026-12-28', slots: [{ id: 5, time: '11:00' }] }]],
        [BOOKINGS]: [200, bookings],
    });
    renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route: '/dashboard' });
    return fetchMock;
};

beforeAll(async () => {
    await Promise.all([
        import('@/components/dashboard/components/dashboard-header'),
        import('@/components/dashboard/dashboard'),
        import('@/components/visits/visits'),
        import('@/components/settings/settings'),
        import('@/components/contact/dashboard-contact'),
    ]);
}, 30_000);

beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn());
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('Dashboard page in the app', () => {
    it('shows its own tab title after entering on another page', async () => {
        const servedTitle = document.createElement('title');
        servedTitle.textContent = PAGE_META.contact.title;
        document.head.append(servedTitle);
        onTestFinished(() => servedTitle.remove());

        renderDashboard();

        await waitFor(() => expect(document.title).toBe(DASHBOARD_META.title));
    });

    it('shows the same next visit in the card, the calendar and the list, from a single request', async () => {
        const fetchMock = renderDashboard();

        const card = within(await screen.findByRole('region', { name: 'Tuesday, Dec 29' }));
        expect(card.getByText(/Kitchen/)).toBeInTheDocument();

        const closedDay = within(screen.getByRole('table', { name: 'December 2026' })).getByText('29').closest('td');
        expect(closedDay).toHaveTextContent(CALENDAR_COPY.legendVisit);

        const [first] = screen.getAllByRole('article');
        expect(within(first).getByRole('heading', { name: 'Kitchen' })).toBeInTheDocument();
        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(1);
    });

    it('says when the next visit is in one place only, not in the header too', async () => {
        renderDashboard();
        await screen.findByRole('region', { name: 'Tuesday, Dec 29' });

        expect(within(screen.getByRole('banner')).queryByRole('link', { name: /^Next visit/ })).not.toBeInTheDocument();
    });

    it.each([
        ['the card', () => screen.getByRole('link', { name: VISIT_CARD_COPY.view })],
        ['the list', () => screen.getByRole('link', { name: new RegExp(`^${BOOKINGS_COPY.seeAll}`) })],
    ])('opens the visits page from %s', async (_, link) => {
        renderDashboard();
        await screen.findByRole('region', { name: 'Tuesday, Dec 29' });
        await userEvent.click(link());

        expect(await screen.findByRole('heading', { level: 1, name: `${VISITS_HEADING.title} ${VISITS_HEADING.accent}` })).toBeInTheDocument();
    });

    it('does not ask a new customer for a review', async () => {
        stubFetch({
            '/api/auth/validate': [200, { ...testUser, feedbackGiven: false }],
            [AVAILABILITY_ENDPOINT]: [200, []],
            [BOOKINGS]: [200, []],
        });
        renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route: '/dashboard' });
        await screen.findByRole('region', { name: `${BOOKINGS_COPY.title} ${BOOKINGS_COPY.accent}` });

        expect(screen.queryByText(FEEDBACK_COPY.body)).not.toBeInTheDocument();
        expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    });

    it.each(dashboardNavLinks)('has a page behind $label in the menu', async ({ to }) => {
        stubFetch({
            '/api/auth/validate': [200, testUser],
            [AVAILABILITY_ENDPOINT]: [200, []],
            [BOOKINGS]: [200, bookings],
        });
        renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route: to });

        expect(await screen.findByRole('main')).toBeInTheDocument();
    });
});
