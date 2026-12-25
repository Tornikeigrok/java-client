import { screen, waitFor, within } from '@testing-library/react';
import { DashboardVisitCard } from '@/components/dashboard/components/dashboard-visit-card';
import { BOOKING_STATUS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { QUOTES_ROUTE, VISITS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { VISIT_CARD_COPY as COPY } from '@/components/dashboard/constants/dashboard-visit-card-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const BOOKINGS = '/api/bookings';

const booking = (changes: Partial<Booking> = {}): Booking => ({
    id: 7,
    date: '2026-12-28',
    time: '13:00:00',
    status: 'CONFIRMED',
    customerNote: null,
    rooms: [{ name: 'Kitchen', imageUrls: ['https://photos.test/kitchen'] }],
    ...changes,
});

const renderCard = (reply: Reply) => {
    stubFetch({ [BOOKINGS]: reply });
    return renderWithProviders(<DashboardVisitCard />, { route: '/dashboard' });
};

const renderLoaded = async (...bookings: Booking[]) => {
    renderCard([200, bookings]);
    return within(await screen.findByRole('region'));
};

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('DashboardVisitCard: loading and failed', () => {
    it('says it is loading, without a heading or link yet', () => {
        renderCard('never');

        expect(screen.getByRole('status')).toHaveTextContent(COPY.loading);
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('steps aside after a failure instead of claiming nothing is planned', async () => {
        const { container } = renderCard([500, {}]);

        await waitFor(() => expect(container).toBeEmptyDOMElement());
    });
});

describe('DashboardVisitCard: next visit', () => {
    it('shows the day, time, rooms and status', async () => {
        const card = await renderLoaded(booking({ rooms: [{ name: 'Kitchen', imageUrls: [] }, { name: 'Pantry', imageUrls: [] }] }));

        expect(card.getByRole('heading', { level: 2, name: 'Monday, Dec 28' })).toBeInTheDocument();
        expect(card.getByText('1:00 pm')).toBeInTheDocument();
        expect(card.getByText(/Kitchen and Pantry/)).toBeInTheDocument();
        expect(card.getByText(BOOKING_STATUS.CONFIRMED.label)).toBeInTheDocument();
        expect(card.getByText('Monday, Dec 28')).toHaveAttribute('datetime', '2026-12-28T13:00:00');
    });

    it.each([
        ['2026-12-23', 'Today, Dec 23', COPY.next],
        ['2026-12-24', 'Tomorrow, Dec 24', COPY.next],
        ['2026-12-25', 'Friday, Dec 25', `${COPY.next}, in 2 days`],
        ['2027-01-02', 'Saturday, Jan 2', `${COPY.next}, in 10 days`],
    ])('counts down to a visit on %s', async (date, title, eyebrow) => {
        const card = await renderLoaded(booking({ date }));

        expect(card.getByRole('heading', { level: 2 })).toHaveTextContent(title);
        expect(card.getByText(eyebrow)).toBeInTheDocument();
    });

    it('picks the soonest visit still to come', async () => {
        const card = await renderLoaded(
            booking({ id: 1, date: '2027-01-05' }),
            booking({ id: 2, date: '2026-12-28' }),
            booking({ id: 3, date: '2026-12-24', status: 'CANCELLED' }),
            booking({ id: 4, date: '2026-12-01', status: 'COMPLETED' }),
        );

        expect(card.getByRole('heading', { level: 2 })).toHaveTextContent('Monday, Dec 28');
    });

    it('shows no pictures', async () => {
        await renderLoaded(booking());
        expect(screen.getByRole('region').querySelector('img')).toBeNull();
    });
});

describe('DashboardVisitCard: link', () => {
    it('goes straight to a quote that is waiting for an answer', async () => {
        const card = await renderLoaded(booking({ status: 'REQUESTED', quoteStatus: 'SENT' }));
        expect(card.getByRole('link', { name: COPY.quote })).toHaveAttribute('href', `${QUOTES_ROUTE}/booking/7`);
    });

    it.each([
        ['REQUESTED', null],
        ['REQUESTED', 'EXPIRED'],
        ['CONFIRMED', 'ACCEPTED'],
        ['CONFIRMED', 'SENT'],
    ] as const)('goes to the visits page for a %s visit with a %s quote', async (status, quoteStatus) => {
        const card = await renderLoaded(booking({ status, quoteStatus }));
        expect(card.getByRole('link', { name: COPY.view })).toHaveAttribute('href', VISITS_ROUTE);
    });
});

describe('DashboardVisitCard: nothing planned', () => {
    it.each([
        ['no visits at all', []],
        ['only past and cancelled ones', [booking({ status: 'CANCELLED' }), booking({ id: 8, date: '2026-12-01', status: 'COMPLETED' })]],
    ])('leads to the calendar with %s', async (_, bookings) => {
        const card = await renderLoaded(...bookings);

        expect(card.getByRole('heading', { level: 2, name: COPY.none.title })).toBeInTheDocument();
        expect(card.getByText(COPY.none.body)).toBeInTheDocument();
        expect(card.getByRole('link', { name: COPY.none.link.label })).toHaveAttribute('href', '/dashboard#calendar');
        expect(card.queryByText(COPY.next)).not.toBeInTheDocument();
    });
});
