import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BOOKING_STATUS, BOOKINGS_COPY, MAX_ROOM_THUMBS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking, BookingRoom, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { PAST_COPY, QUOTE_LINK_LABEL, ROOMS_BEFORE_SCROLL, UPCOMING_COPY, VISITS_HEADING, VISITS_META } from '@/components/visits/constants/visits-constants';
import { Visits } from '@/components/visits/visits';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const BOOKINGS = '/api/bookings';
const PAGE_TITLE = `${VISITS_HEADING.title} ${VISITS_HEADING.accent}`;

const room = (name: string, photos = 2): BookingRoom => ({ name, imageUrls: Array.from({ length: photos }, (_, i) => `https://photos.test/${name}-${i + 1}`) });
const roomsOf = (count: number) => Array.from({ length: count }, (_, i) => room(`Room${i + 1}`));
const booking = (changes: Partial<Booking> = {}): Booking => ({
    id: 1,
    date: '2026-12-28',
    time: '13:00:00',
    status: 'REQUESTED',
    customerNote: null,
    rooms: [room('Kitchen')],
    ...changes,
});
const pastBooking = (changes: Partial<Booking> = {}) => booking({ date: '2026-12-01', status: 'COMPLETED', ...changes });

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderVisits = (reply: Reply) => {
    routes[BOOKINGS] = reply;
    return renderWithProviders(<Visits />, { route: '/dashboard/visits' });
};

const renderLoaded = async (...bookings: Booking[]) => {
    const view = renderVisits([200, bookings]);
    await screen.findByRole('region', { name: UPCOMING_COPY.title });
    return view;
};

const upcoming = () => screen.getByRole('region', { name: UPCOMING_COPY.title });
const past = () => screen.getByRole('region', { name: PAST_COPY.title });
const visitsIn = (section: HTMLElement) => within(section).queryAllByRole('article');
const nextVisit = () => visitsIn(upcoming())[0];
const laterVisits = () => visitsIn(upcoming()).slice(1);
const datesIn = (section: HTMLElement) => visitsIn(section).map((visit) => visit.querySelector('time')!.getAttribute('datetime')!.slice(0, 10));
const photoUrls = (visit: HTMLElement) => [...visit.querySelectorAll('img')].map(({ src }) => src);
const steps = () => within(screen.getByRole('region', { name: UPCOMING_COPY.progress })).getAllByRole('listitem');

beforeEach(() => {
    routes = {};
    fetchMock = stubFetch(routes);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('Visits: page', () => {
    it('is the main landmark, named by its only h1', async () => {
        await renderLoaded(booking(), pastBooking({ id: 2 }));

        expect(screen.getByRole('main', { name: PAGE_TITLE })).toBeInTheDocument();
        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    });

    it('has its own title and stays out of search results', async () => {
        await renderLoaded();

        expect(document.title).toBe(VISITS_META.title);
        expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });

    it.each<[string, Reply]>([
        ['while loading', 'never'],
        ['with no visits', [200, []]],
        ['with visits', [200, [booking()]]],
        ['after a failure', [500, {}]],
    ])('explains how a visit gets confirmed %s', async (_, reply) => {
        renderVisits(reply);
        if (reply !== 'never') await waitFor(() => expect(screen.queryByText(BOOKINGS_COPY.loading)).not.toBeInTheDocument());

        expect(screen.getByRole('heading', { level: 1, name: PAGE_TITLE })).toBeInTheDocument();
        expect(screen.getByText(VISITS_HEADING.body)).toBeInTheDocument();
    });
});

describe('Visits: loading, empty and failed', () => {
    it('shows a short message while loading, and no empty state yet', () => {
        renderVisits('never');

        expect(screen.getByRole('status')).toHaveTextContent(BOOKINGS_COPY.loading);
        expect(screen.queryByText(UPCOMING_COPY.empty.title)).not.toBeInTheDocument();
        expect(screen.queryByText(PAST_COPY.empty.title)).not.toBeInTheDocument();
    });

    it('asks the bookings endpoint once', async () => {
        await renderLoaded(booking());
        expect(callsTo(fetchMock, BOOKINGS)).toEqual([['GET', undefined]]);
    });

    it('says so in both sections when there are no visits', async () => {
        await renderLoaded();

        expect(within(upcoming()).getByText(UPCOMING_COPY.empty.title)).toBeInTheDocument();
        expect(within(past()).getByText(PAST_COPY.empty.title)).toBeInTheDocument();
        expect(screen.queryByRole('article')).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('says only Past is empty for a first booking', async () => {
        await renderLoaded(booking());

        expect(screen.queryByText(UPCOMING_COPY.empty.title)).not.toBeInTheDocument();
        expect(within(past()).getByText(PAST_COPY.empty.title)).toBeInTheDocument();
    });

    it('says only Upcoming is empty when every visit is behind them', async () => {
        await renderLoaded(pastBooking());

        expect(within(upcoming()).getByText(UPCOMING_COPY.empty.title)).toBeInTheDocument();
        expect(screen.queryByText(PAST_COPY.empty.title)).not.toBeInTheDocument();
        expect(screen.queryByRole('region', { name: UPCOMING_COPY.progress })).not.toBeInTheDocument();
    });

    it.each<[string, Booking[]]>([
        ['with visits', [booking()]],
        ['without visits', []],
    ])('leads to the calendar %s', async (_, bookings) => {
        await renderLoaded(...bookings);
        expect(within(upcoming()).getByRole('link', { name: UPCOMING_COPY.book.label })).toHaveAttribute('href', '/dashboard#calendar');
    });

    it('does not pass a failure off as an empty list', async () => {
        renderVisits([500, {}]);

        expect(await screen.findByText(BOOKINGS_COPY.error.title)).toBeInTheDocument();
        expect(screen.queryByText(UPCOMING_COPY.empty.title)).not.toBeInTheDocument();
        expect(screen.queryByText(PAST_COPY.empty.title)).not.toBeInTheDocument();
    });

    it('offers another try after a failure, and recovers', async () => {
        renderVisits([500, {}]);
        const retry = await screen.findByRole('button', { name: BOOKINGS_COPY.error.retry });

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
        expect(nextVisit()).toBeInTheDocument();
        expect(screen.queryByText(BOOKINGS_COPY.error.title)).not.toBeInTheDocument();
    });

    it('swaps in the new signed photo links after a refresh', async () => {
        const { client } = await renderLoaded(booking({ rooms: [{ name: 'Kitchen', imageUrls: ['https://photos.test/a?signature=old'] }] }));
        routes[BOOKINGS] = [200, [booking({ rooms: [{ name: 'Kitchen', imageUrls: ['https://photos.test/a?signature=new'] }] })]];
        await act(() => client.invalidateQueries({ queryKey: [BOOKINGS] }));

        await waitFor(() => expect(photoUrls(nextVisit())).toEqual(['https://photos.test/a?signature=new']));
    });
});

describe('Visits: upcoming and past', () => {
    it('splits the visits, soonest first above and latest first below', async () => {
        await renderLoaded(
            booking({ id: 1, date: '2027-03-01', status: 'CANCELLED' }),
            booking({ id: 2, date: '2027-02-09' }),
            booking({ id: 3, date: '2027-01-12', status: 'CONFIRMED' }),
            booking({ id: 4, date: '2026-12-28' }),
            booking({ id: 5, date: '2026-12-20', status: 'CONFIRMED' }),
            booking({ id: 6, date: '2026-10-07', status: 'COMPLETED' }),
        );

        expect(datesIn(upcoming())).toEqual(['2026-12-28', '2027-01-12', '2027-02-09']);
        expect(datesIn(past())).toEqual(['2027-03-01', '2026-12-20', '2026-10-07']);
    });

    it.each([
        ['just after midnight', 0, 5],
        ['late in the evening', 23, 55],
    ])("keeps today's visit upcoming %s, by the customer's own clock", async (_, hour, minute) => {
        vi.setSystemTime(new Date(2026, 11, 23, hour, minute));
        await renderLoaded(booking({ id: 1, date: '2026-12-23' }), booking({ id: 2, date: '2026-12-22' }));

        expect(datesIn(upcoming())).toEqual(['2026-12-23']);
        expect(datesIn(past())).toEqual(['2026-12-22']);
    });

    it('never features a cancelled visit, even when it is the soonest', async () => {
        await renderLoaded(booking({ id: 1, date: '2027-01-12' }), booking({ id: 2, date: '2026-12-24', status: 'CANCELLED' }));

        expect(datesIn(upcoming())).toEqual(['2027-01-12']);
        expect(datesIn(past())).toEqual(['2026-12-24']);
    });

    it('labels only the first upcoming visit as the next one', async () => {
        await renderLoaded(booking({ id: 1, date: '2027-01-12' }), booking({ id: 2 }), pastBooking({ id: 3 }));

        expect(screen.getAllByText(UPCOMING_COPY.next)).toHaveLength(1);
        expect(within(nextVisit()).getByText(UPCOMING_COPY.next)).toBeInTheDocument();
        expect(laterVisits()).toHaveLength(1);
    });
});

describe('Visits: next visit', () => {
    it.each([
        ['2026-12-28', '13:00:00', 'Monday, December 28 1:00 pm'],
        ['2027-01-05', '09:30:00', 'Tuesday, January 5 9:30 am'],
        ['2027-01-05', '12:00:00', 'Tuesday, January 5 12:00 pm'],
    ])('writes out %s at %s', async (date, time, text) => {
        await renderLoaded(booking({ date, time }));
        const shown = nextVisit().querySelector('time');

        expect(shown?.textContent).toBe(text);
        expect(shown).toHaveAttribute('datetime', `${date}T${time}`);
    });

    it('lists each room with its number of photos', async () => {
        await renderLoaded(booking({ rooms: [room('Kitchen', 3), room('Pantry', 1), room('Attic', 0)] }));
        const rows = within(screen.getByRole('list', { name: UPCOMING_COPY.rooms })).getAllByRole('listitem');

        expect(rows.map((row) => [...row.children].map(({ textContent }) => textContent))).toEqual([
            ['Kitchen', '3 photos'],
            ['Pantry', '1 photo'],
            ['Attic', '0 photos'],
        ]);
    });

    it('lets a short room list take the space it needs', async () => {
        await renderLoaded(booking({ rooms: roomsOf(ROOMS_BEFORE_SCROLL) }));
        const list = screen.getByRole('list', { name: UPCOMING_COPY.rooms });

        expect(list).not.toHaveAttribute('tabindex');
        expect(list).not.toHaveClass('overflow-y-auto');
    });

    it('scrolls a long room list, says how many there are, and still lists them all', async () => {
        const count = ROOMS_BEFORE_SCROLL + 5;
        await renderLoaded(booking({ rooms: roomsOf(count) }));
        const list = screen.getByRole('list', { name: `${UPCOMING_COPY.rooms} (${count})` });

        expect(list).toHaveClass('overflow-y-auto');
        expect(within(list).getAllByRole('listitem')).toHaveLength(count);
    });

    it('starts scrolling one room past the limit, reachable by keyboard', async () => {
        await renderLoaded(booking({ rooms: roomsOf(ROOMS_BEFORE_SCROLL + 1) }));
        expect(screen.getByRole('list', { name: `${UPCOMING_COPY.rooms} (${ROOMS_BEFORE_SCROLL + 1})` })).toHaveAttribute('tabindex', '0');
    });

    it('shows the first photo of each room, up to the limit', async () => {
        await renderLoaded(booking({ rooms: roomsOf(MAX_ROOM_THUMBS + 2) }));
        expect(photoUrls(nextVisit())).toEqual(roomsOf(MAX_ROOM_THUMBS).map(({ imageUrls }) => imageUrls[0]));
    });

    it('skips rooms without photos instead of showing a broken picture', async () => {
        await renderLoaded(booking({ rooms: [room('Attic', 0), room('Pantry')] }));
        expect(photoUrls(nextVisit())).toEqual(['https://photos.test/Pantry-1']);
    });

    it('still shows the visit when it has no photos at all', async () => {
        await renderLoaded(booking({ rooms: [room('Attic', 0)] }));

        expect(photoUrls(nextVisit())).toEqual([]);
        expect(within(nextVisit()).getByText('Attic')).toBeInTheDocument();
    });
});

describe('Visits: progress', () => {
    const currentStep = () => steps().filter((step) => step.getAttribute('aria-current') === 'step');
    const doneSteps = () => steps().flatMap((step, i) => (within(step).queryByText('(done)') ? [i] : []));

    it.each(['REQUESTED', 'CONFIRMED'] as const)('explains every step of a %s visit, in order', async (status) => {
        await renderLoaded(booking({ status }));

        expect(steps()).toHaveLength(UPCOMING_COPY.steps[status].length);
        UPCOMING_COPY.steps[status].forEach(({ title, body }, i) => {
            expect(steps()[i]).toHaveTextContent(title);
            expect(steps()[i]).toHaveTextContent(body);
        });
    });

    it('is waiting for the quote once the request is in', async () => {
        await renderLoaded(booking({ status: 'REQUESTED' }));

        expect(currentStep()).toEqual([steps()[1]]);
        expect(doneSteps()).toEqual([0]);
        expect(steps().map((step) => step.querySelectorAll('svg').length)).toEqual([1, 0, 0]);
    });

    it('ends on the confirmed visit, with every step checked', async () => {
        await renderLoaded(booking({ status: 'CONFIRMED' }));

        expect(currentStep()).toEqual([steps()[2]]);
        expect(doneSteps()).toEqual([0, 1]);
        expect(steps().map((step) => step.querySelectorAll('svg').length)).toEqual([1, 1, 1]);
    });

    it('moves on when the quote is accepted and the visits refresh', async () => {
        const { client } = await renderLoaded(booking({ status: 'REQUESTED' }));
        routes[BOOKINGS] = [200, [booking({ status: 'CONFIRMED' })]];
        await act(() => client.invalidateQueries({ queryKey: [BOOKINGS] }));

        await waitFor(() => expect(currentStep()).toEqual([steps()[2]]));
    });
});

describe('Visits: rows', () => {
    it('gives later and past visits the same row', async () => {
        await renderLoaded(booking({ id: 1, date: '2027-01-05', time: '09:30:00', rooms: [room('Kitchen'), room('Pantry')] }), booking({ id: 2 }), pastBooking({ id: 3 }));

        const [later] = laterVisits();
        const [earlier] = visitsIn(past());
        expect(later.querySelector('time')?.textContent).toBe('Jan 5 Tuesday, 9:30 am');
        expect(within(later).getByRole('heading', { level: 3, name: 'Kitchen and Pantry' })).toBeInTheDocument();
        expect(earlier.querySelector('time')?.textContent).toBe('Dec 1 Tuesday, 1:00 pm');
        expect(within(earlier).getByRole('heading', { level: 3, name: 'Kitchen' })).toBeInTheDocument();
    });

    it.each(Object.keys(BOOKING_STATUS) as BookingStatus[])('says where a past %s visit stands', async (status) => {
        await renderLoaded(pastBooking({ status }));
        expect(within(visitsIn(past())[0]).getByText(BOOKING_STATUS[status].label)).toBeInTheDocument();
    });

    it('crosses out the date of a cancelled visit only', async () => {
        await renderLoaded(pastBooking({ id: 1, date: '2026-12-02', status: 'CANCELLED' }), pastBooking({ id: 2 }));

        expect(screen.getByText('Dec 2')).toHaveClass('line-through');
        expect(screen.getByText('Dec 1')).not.toHaveClass('line-through');
    });

    it('shows one photo per room, up to the limit, loaded only near the screen', async () => {
        await renderLoaded(pastBooking({ rooms: roomsOf(MAX_ROOM_THUMBS + 1) }));
        const [visit] = visitsIn(past());

        expect(photoUrls(visit)).toEqual(roomsOf(MAX_ROOM_THUMBS).map(({ imageUrls }) => imageUrls[0]));
        visit.querySelectorAll('img').forEach((img) => expect(img).toHaveAttribute('loading', 'lazy'));
    });

    it('leaves the photos out when a visit has none', async () => {
        await renderLoaded(pastBooking({ rooms: [room('Garage', 0)] }));
        expect(photoUrls(visitsIn(past())[0])).toEqual([]);
    });

    it('keeps decorative photos away from screen readers', async () => {
        await renderLoaded(booking({ id: 1, date: '2027-01-05' }), booking({ id: 2 }), pastBooking({ id: 3 }));

        expect(document.querySelectorAll('main img')).toHaveLength(3);
        expect(screen.queryAllByRole('img')).toEqual([]);
    });
});

describe('Visits: quotes', () => {
    const findLink = (visit: HTMLElement) => within(visit).queryByRole('link', { name: new RegExp(`^${QUOTE_LINK_LABEL}`) });

    // Regression: "/dashboard/quotes/7" would open the quote whose own id is 7, not the one for booking 7.
    it('leads to the quote by the booking id, from the next, later and past visits', async () => {
        await renderLoaded(
            booking({ id: 7, quoteStatus: 'SENT' }),
            booking({ id: 8, date: '2027-01-05', quoteStatus: 'SENT' }),
            pastBooking({ id: 9, quoteStatus: 'ACCEPTED' }),
        );

        expect([...visitsIn(upcoming()), ...visitsIn(past())].map((visit) => findLink(visit)?.getAttribute('href')).sort()).toEqual([
            '/dashboard/quotes/booking/7',
            '/dashboard/quotes/booking/8',
            '/dashboard/quotes/booking/9',
        ]);
    });

    // Regression: every visit had the link, even with no quote to see yet.
    it.each([undefined, null])('has no link while still waiting for a quote (%s)', async (quoteStatus) => {
        await renderLoaded(booking({ id: 1, quoteStatus }), booking({ id: 2, date: '2027-01-05', quoteStatus }), pastBooking({ id: 3, status: 'CANCELLED', quoteStatus }));

        [...visitsIn(upcoming()), ...visitsIn(past())].forEach((visit) => expect(findLink(visit)).not.toBeInTheDocument());
        expect(within(laterVisits()[0]).getByText(BOOKING_STATUS.REQUESTED.label)).toBeInTheDocument();
    });

    it.each([
        ['CONFIRMED', 'ACCEPTED'],
        ['COMPLETED', 'ACCEPTED'],
        ['CANCELLED', 'DECLINED'],
    ] as const)('keeps the link on a %s visit', async (status, quoteStatus) => {
        await renderLoaded(pastBooking({ status, quoteStatus }));
        expect(findLink(visitsIn(past())[0])).toBeInTheDocument();
    });

    it.each([
        ['SENT', 'Quote ready', 'QUOTED'],
        ['EXPIRED', 'Quote expired', 'EXPIRED'],
    ] as const)('stops saying "waiting" once the quote is %s', async (quoteStatus, label, copy) => {
        await renderLoaded(booking({ id: 1, quoteStatus }), booking({ id: 2, date: '2027-01-05', quoteStatus }));

        expect(within(laterVisits()[0]).getByText(label)).toBeInTheDocument();
        expect(screen.queryByText(BOOKING_STATUS.REQUESTED.label)).not.toBeInTheDocument();
        UPCOMING_COPY.steps[copy].forEach(({ title, body }, i) => {
            expect(steps()[i]).toHaveTextContent(title);
            expect(steps()[i]).toHaveTextContent(body);
        });
        expect(steps()[1]).toHaveAttribute('aria-current', 'step');
    });

    it('names the day, so the links can be told apart', async () => {
        await renderLoaded(booking({ quoteStatus: 'SENT' }));
        expect(findLink(nextVisit())).toHaveAccessibleName(`${QUOTE_LINK_LABEL} for December 28`);
    });
});
