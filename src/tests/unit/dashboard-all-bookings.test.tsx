import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardAllBookings } from '@/components/dashboard/components/dashboard-all-bookings';
import { BOOKING_STATUS, BOOKINGS_COPY, BOOKINGS_NOTES, MAX_OVERVIEW_BOOKINGS, MAX_ROOM_THUMBS, statusLabel } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { QUOTES_ROUTE, VISITS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { Booking, BookingRoom, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { QUOTE_LINK_LABEL } from '@/components/visits/constants/visits-constants';
import { renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';

const BOOKINGS = '/api/bookings';

const room = (name: string): BookingRoom => ({ name, imageUrls: [`https://photos.test/${name}-1`, `https://photos.test/${name}-2`] });
const booking = (changes: Partial<Booking> = {}): Booking => ({
    id: 1,
    date: '2026-12-28',
    time: '13:00:00',
    status: 'REQUESTED',
    customerNote: null,
    rooms: [room('Kitchen')],
    ...changes,
});

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderBookings = (reply: Reply) => {
    routes[BOOKINGS] = reply;
    return renderWithProviders(<DashboardAllBookings />, { route: '/dashboard' });
};

// Renders and waits for the visits to arrive.
const renderLoaded = async (...bookings: Booking[]) => {
    const view = renderBookings([200, bookings]);
    await screen.findAllByRole('article');
    return view;
};

const visits = () => screen.getAllByRole('article');
const roomNames = () => screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent);
// The photos are decorative (the rooms are named beside them), so they have no role to find them by.
const photoUrls = (visit: HTMLElement) => [...visit.querySelectorAll('img')].map(({ src }) => src);
const noteOf = (status: BookingStatus) => BOOKINGS_NOTES.find((note) => note.status === status)!.text;

beforeEach(() => {
    routes = {};
    fetchMock = stubFetch(routes);
    // Only the clock is faked: React Query and user-event still need real timers.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('DashboardAllBookings: loading, empty and failed', () => {
    it('shows a short message while loading', () => {
        renderBookings('never');

        expect(screen.getByRole('status')).toHaveTextContent(BOOKINGS_COPY.loading);
        expect(screen.queryByRole('article')).not.toBeInTheDocument();
    });

    it('asks the bookings endpoint once', async () => {
        await renderLoaded(booking());
        expect(callsTo(fetchMock, BOOKINGS)).toEqual([['GET', undefined]]);
    });

    it('says so when there are no visits yet, without a note about them', async () => {
        renderBookings([200, []]);

        expect(await screen.findByText(BOOKINGS_COPY.empty.title)).toBeInTheDocument();
        expect(screen.queryByText(BOOKINGS_COPY.loading)).not.toBeInTheDocument();
        BOOKINGS_NOTES.forEach(({ text }) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    });

    it('offers another try after a failure, and recovers', async () => {
        renderBookings([500, {}]);
        const retry = await screen.findByRole('button', { name: BOOKINGS_COPY.error.retry });
        expect(screen.getByText(BOOKINGS_COPY.error.title)).toBeInTheDocument();

        routes[BOOKINGS] = [200, [booking()]];
        await userEvent.click(retry);

        expect(await screen.findByRole('article')).toBeInTheDocument();
        expect(screen.queryByText(BOOKINGS_COPY.error.title)).not.toBeInTheDocument();
    });

    it('keeps the visits on screen when a later refresh fails', async () => {
        const { client } = await renderLoaded(booking());
        routes[BOOKINGS] = [500, {}];
        await act(() => client.invalidateQueries({ queryKey: [BOOKINGS] }));

        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(2);
        expect(visits()).toHaveLength(1);
        expect(screen.queryByText(BOOKINGS_COPY.error.title)).not.toBeInTheDocument();
    });
});

describe('DashboardAllBookings: visits', () => {
    it('lists visits whatever their status, upcoming ones first', async () => {
        await renderLoaded(
            booking({ id: 9, rooms: [room('Pantry')], status: 'CANCELLED' }),
            booking({ id: 4, rooms: [room('Garage')], status: 'REQUESTED' }),
            booking({ id: 2, rooms: [room('Closet')], status: 'COMPLETED' }),
        );
        expect(roomNames()).toEqual(['Garage', 'Pantry', 'Closet']);
    });

    // The API sends the furthest date first.
    it('shows the soonest visits when there are more than fit', async () => {
        await renderLoaded(
            booking({ id: 1, date: '2027-01-30', rooms: [room('Attic')] }),
            booking({ id: 2, date: '2027-01-25', rooms: [room('Office')] }),
            booking({ id: 3, date: '2026-12-31', rooms: [room('Kitchen')] }),
            booking({ id: 4, date: '2026-12-29', rooms: [room('Closet')] }),
            booking({ id: 5, date: '2026-12-01', rooms: [room('Garage')], status: 'COMPLETED' }),
        );
        expect(roomNames()).toEqual(['Closet', 'Kitchen', 'Office']);
    });

    it('shows no link to the visits page before there are any visits', async () => {
        renderBookings([200, []]);
        await screen.findByText(BOOKINGS_COPY.empty.title);

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it.each([1, MAX_OVERVIEW_BOOKINGS, MAX_OVERVIEW_BOOKINGS + 1])('links to all visits and stops at the limit, with %i of them', async (total) => {
        await renderLoaded(...Array.from({ length: total }, (_, id) => booking({ id })));

        expect(visits()).toHaveLength(Math.min(total, MAX_OVERVIEW_BOOKINGS));
        expect(screen.getByRole('link', { name: `${BOOKINGS_COPY.seeAll} ${total}` })).toHaveAttribute('href', VISITS_ROUTE);
    });

    // The year only matters when it isn't this one.
    it.each([
        ['this year', '2026-12-28', '13:00:00', 'Dec 28', 'Monday, 1:00 pm'],
        ['next year', '2027-01-05', '09:30:00', 'Jan 2027 5', 'Tuesday, 9:30 am'],
        ['last year', '2025-10-20', '12:00:00', 'Oct 2025 20', 'Monday, 12:00 pm'],
    ])('shows the day and time of a visit %s', async (_, date, time, day, when) => {
        await renderLoaded(booking({ date, time }));
        const shown = visits()[0].querySelector('time');

        expect(shown?.textContent).toBe(day);
        expect(within(visits()[0]).getByText(when)).toBeInTheDocument();
        expect(shown).toHaveAttribute('datetime', `${date}T${time}`);
    });

    it.each([
        [['Kitchen'], 'Kitchen'],
        [['Kitchen', 'Pantry'], 'Kitchen and Pantry'],
        [['Kitchen', 'Pantry', 'Attic'], 'Kitchen, Pantry, and Attic'],
    ])('names the rooms %j as a sentence would', async (names, text) => {
        await renderLoaded(booking({ rooms: names.map(room) }));
        expect(roomNames()).toEqual([text]);
    });

    it.each(Object.entries(BOOKING_STATUS))('says where a %s visit stands', async (status, { label }) => {
        await renderLoaded(booking({ status: status as BookingStatus }));
        expect(within(visits()[0]).getByText(label)).toBeInTheDocument();
    });

    // Regression: it kept saying "Waiting for quote" after the quote was sent.
    it.each([
        ['SENT', 'Quote ready'],
        ['EXPIRED', 'Quote expired'],
    ] as const)('stops waiting once the quote is %s', async (quoteStatus, label) => {
        await renderLoaded(booking({ quoteStatus }));

        expect(within(visits()[0]).getByText(label)).toBeInTheDocument();
        expect(screen.queryByText(BOOKING_STATUS.REQUESTED.label)).not.toBeInTheDocument();
    });

    it('links to a quote only while it is waiting for an answer', async () => {
        await renderLoaded(
            booking({ id: 1, quoteStatus: 'EXPIRED', rooms: [room('Attic')] }),
            booking({ id: 2, status: 'CONFIRMED', quoteStatus: 'ACCEPTED', rooms: [room('Closet')] }),
            booking({ id: 3, quoteStatus: 'SENT' }),
        );
        const links = screen.getAllByRole('link', { name: new RegExp(`^${QUOTE_LINK_LABEL}`) });

        expect(links).toHaveLength(1);
        expect(links[0]).toHaveAttribute('href', `${QUOTES_ROUTE}/booking/3`);
    });
});

describe('DashboardAllBookings: photos', () => {
    it('shows the first photo of each room', async () => {
        await renderLoaded(booking({ rooms: [room('Kitchen'), room('Pantry')] }));
        expect(photoUrls(visits()[0])).toEqual(['https://photos.test/Kitchen-1', 'https://photos.test/Pantry-1']);
    });

    it('waits to load photos until they are near the screen', async () => {
        await renderLoaded(booking());
        expect(visits()[0].querySelector('img')).toHaveAttribute('loading', 'lazy');
    });

    it('does not count anything when every room fits', async () => {
        await renderLoaded(booking({ rooms: Array.from({ length: MAX_ROOM_THUMBS }, (_, i) => room(`Room${i}`)) }));

        expect(photoUrls(visits()[0])).toHaveLength(MAX_ROOM_THUMBS);
        expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
    });

    it('stops at the limit and counts the rooms left over', async () => {
        await renderLoaded(booking({ rooms: Array.from({ length: MAX_ROOM_THUMBS + 2 }, (_, i) => room(`Room${i}`)) }));

        expect(photoUrls(visits()[0])).toHaveLength(MAX_ROOM_THUMBS);
        expect(screen.getByText('+2')).toBeInTheDocument();
    });

    it('leaves a blank tile, not a broken picture, for a room without photos', async () => {
        await renderLoaded(booking({ rooms: [{ name: 'Attic', imageUrls: [] }, room('Pantry')] }));

        expect(photoUrls(visits()[0])).toEqual(['https://photos.test/Pantry-1']);
        expect(visits()[0].querySelectorAll('li')).toHaveLength(2);
    });
});

describe('DashboardAllBookings: the note above the visits', () => {
    it('is said once, however many visits are waiting', async () => {
        await renderLoaded(booking({ id: 1 }), booking({ id: 2 }), booking({ id: 3 }));
        expect(screen.getAllByText(noteOf('REQUESTED'))).toHaveLength(1);
    });

    it('explains the quote first when some visits are confirmed and others still waiting', async () => {
        await renderLoaded(booking({ id: 1, status: 'CONFIRMED' }), booking({ id: 2, status: 'REQUESTED' }));

        expect(screen.getByText(noteOf('REQUESTED'))).toBeInTheDocument();
        expect(screen.queryByText(noteOf('CONFIRMED'))).not.toBeInTheDocument();
    });

    it('turns to the confirmed visits once nothing is waiting', async () => {
        await renderLoaded(booking({ id: 1, status: 'COMPLETED' }), booking({ id: 2, status: 'CONFIRMED' }));
        expect(screen.getByText(noteOf('CONFIRMED'))).toBeInTheDocument();
    });

    it('goes away when every visit is finished or cancelled', async () => {
        await renderLoaded(booking({ id: 1, status: 'COMPLETED' }), booking({ id: 2, status: 'CANCELLED' }));
        BOOKINGS_NOTES.forEach(({ text }) => expect(screen.queryByText(text)).not.toBeInTheDocument());
    });
});

describe('DashboardAllBookings: structure', () => {
    it('is a named region under an h2, leaving the h1 to the welcome', async () => {
        await renderLoaded(booking());
        const name = `${BOOKINGS_COPY.title} ${BOOKINGS_COPY.accent}`;

        expect(screen.getByRole('region', { name })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    });
});

describe('statusLabel', () => {
    it.each([undefined, null])('waits for a quote while there is none (%s)', (quoteStatus) => {
        expect(statusLabel({ status: 'REQUESTED', quoteStatus })).toBe(BOOKING_STATUS.REQUESTED.label);
    });

    it.each([
        ['CONFIRMED', 'ACCEPTED'],
        ['COMPLETED', 'ACCEPTED'],
        ['CANCELLED', 'DECLINED'],
        ['CANCELLED', 'SENT'],
        ['CANCELLED', 'EXPIRED'],
    ] as const)('goes by the visit once it is %s, whatever its %s quote says', (status, quoteStatus) => {
        expect(statusLabel({ status, quoteStatus })).toBe(BOOKING_STATUS[status].label);
    });
});
