import { Suspense } from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { BOOKINGS_COPY } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { FEEDBACK_COPY, FEEDBACK_ENDPOINT, FEEDBACK_SENT_TOAST } from '@/components/dashboard/constants/dashboard-feedback-constants';
import { VISIT_CARD_COPY } from '@/components/dashboard/constants/dashboard-visit-card-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { VISITS_HEADING } from '@/components/visits/constants/visits-constants';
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

    it('takes feedback under the visits, once', async () => {
        const fetchMock = stubFetch({
            '/api/auth/validate': [200, { ...testUser, feedbackGiven: false }],
            [AVAILABILITY_ENDPOINT]: [200, []],
            [BOOKINGS]: [200, bookings],
            [FEEDBACK_ENDPOINT]: [201],
        });
        renderWithProviders(<Suspense fallback={null}><App /></Suspense>, { route: '/dashboard' });

        const name = `${FEEDBACK_COPY.title} ${FEEDBACK_COPY.accent}`;
        const feedback = await screen.findByRole('region', { name });
        const visits = screen.getByRole('region', { name: `${BOOKINGS_COPY.title} ${BOOKINGS_COPY.accent}` });
        expect(visits.compareDocumentPosition(feedback) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

        await userEvent.click(within(feedback).getByRole('radio', { name: '5 stars' }));
        await userEvent.type(within(feedback).getByRole('textbox'), 'Loved it');
        await userEvent.click(within(feedback).getByRole('button', { name: FEEDBACK_COPY.submit }));

        expect(await screen.findByText(FEEDBACK_SENT_TOAST.title)).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole('region', { name })).not.toBeInTheDocument());
        expect(callsTo(fetchMock, FEEDBACK_ENDPOINT)).toEqual([['POST', { feedback: 'Loved it', stars: 5 }]]);
    });
});
