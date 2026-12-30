import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BOOKING_STATUS, BOOKINGS_COPY } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking, BookingRoom, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { BOOK_LINK, DETAILS_COPY, EMPTY_COPY, INDEX_COPY, QUOTE_LINK_LABEL, VISIT_STEPS, VISITS_HEADING, VISITS_META } from '@/components/visits/constants/visits-constants';
import { Visits } from '@/components/visits/visits';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const BOOKINGS = '/api/bookings';
const VISITS = '/dashboard/visits';
const PAGE_TITLE = `${VISITS_HEADING.title} ${VISITS_HEADING.accent}`;

const room = (name: string, photos = 2): BookingRoom => ({ name, imageUrls: Array.from({ length: photos }, (_, i) => `https://photos.test/${name}-${i + 1}`) });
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

const renderVisits = (reply: Reply, route = VISITS) => {
    routes[BOOKINGS] = reply;
    return renderWithProviders(<Visits />, { route });
};

const renderAt = async (search: string, ...bookings: Booking[]) => {
    const view = renderVisits([200, bookings], VISITS + search);
    await screen.findByRole('article');
    return view;
};
const renderLoaded = (...bookings: Booking[]) => renderAt('', ...bookings);

const refreshWith = async (client: Awaited<ReturnType<typeof renderLoaded>>['client'], reply: Reply) => {
    routes[BOOKINGS] = reply;
    await act(() => client.invalidateQueries({ queryKey: [BOOKINGS] }));
};

const index = () => screen.getByRole('navigation', { name: INDEX_COPY.label });
const upcoming = () => within(index()).getByRole('region', { name: INDEX_COPY.upcoming.title });
const past = () => within(index()).getByRole('region', { name: INDEX_COPY.past.title });
const linksIn = (group: HTMLElement) => within(group).queryAllByRole('link');
const datesIn = (group: HTMLElement) => linksIn(group).map((link) => link.querySelector('time')?.getAttribute('datetime'));
const currentLinks = () => linksIn(index()).filter((link) => link.getAttribute('aria-current') === 'true');

const details = () => screen.getByRole('article');
const openDate = () => details().querySelector('time')?.getAttribute('datetime');
const steps = () => within(screen.getByRole('list', { name: DETAILS_COPY.progress })).getAllByRole('listitem');
const quoteLink = () => within(details()).queryByRole('link', { name: new RegExp(`^${QUOTE_LINK_LABEL}`) });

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
        await renderLoaded(booking());

        expect(document.title).toBe(VISITS_META.title);
        expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });

    it.each<[string, Reply]>([
        ['while loading', 'never'],
        ['with no visits', [200, []]],
        ['with visits', [200, [booking()]]],
        ['after a failure', [500, {}]],
    ])('keeps its heading and the way to the calendar %s', async (_, reply) => {
        renderVisits(reply);
        if (reply !== 'never') await waitFor(() => expect(screen.queryByText(BOOKINGS_COPY.loading)).not.toBeInTheDocument());

        expect(screen.getByRole('heading', { level: 1, name: PAGE_TITLE })).toBeInTheDocument();
        expect(screen.getByText(VISITS_HEADING.body)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: BOOK_LINK.label })).toHaveAttribute('href', '/dashboard#calendar');
    });
});

describe('Visits: loading, empty and failed', () => {
    it('shows only a loading message at first', () => {
        renderVisits('never');

        expect(screen.getByRole('status')).toHaveTextContent(BOOKINGS_COPY.loading);
        expect(screen.queryByText(EMPTY_COPY.title)).not.toBeInTheDocument();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });

    it('asks the bookings endpoint once', async () => {
        await renderLoaded(booking());
        expect(callsTo(fetchMock, BOOKINGS)).toEqual([['GET', undefined]]);
    });

    it('invites a first booking when there are no visits', async () => {
        renderVisits([200, []]);
        const invitation = within(await screen.findByRole('region', { name: EMPTY_COPY.title }));

        expect(invitation.getByText(EMPTY_COPY.body)).toBeInTheDocument();
        expect(invitation.queryByText(DETAILS_COPY.arrival)).not.toBeInTheDocument();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(screen.queryByRole('article')).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('says only the past is empty for a first booking', async () => {
        await renderLoaded(booking());

        expect(within(past()).getByText(INDEX_COPY.past.empty)).toBeInTheDocument();
        expect(screen.queryByText(INDEX_COPY.upcoming.empty)).not.toBeInTheDocument();
    });

    it('says only upcoming is empty when every visit is behind them', async () => {
        await renderLoaded(pastBooking());

        expect(within(upcoming()).getByText(INDEX_COPY.upcoming.empty)).toBeInTheDocument();
        expect(screen.queryByText(INDEX_COPY.past.empty)).not.toBeInTheDocument();
    });

    it('does not pass a failure off as an empty list', async () => {
        renderVisits([500, {}]);

        expect(await screen.findByText(BOOKINGS_COPY.error.title)).toBeInTheDocument();
        expect(screen.queryByText(EMPTY_COPY.title)).not.toBeInTheDocument();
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
        await refreshWith(client, [500, {}]);

        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(2);
        expect(details()).toBeInTheDocument();
        expect(screen.queryByText(BOOKINGS_COPY.error.title)).not.toBeInTheDocument();
    });
});

describe('Visits: list', () => {
    it('splits the visits, soonest upcoming first and latest past first', async () => {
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

    it('names each visit by its date, rooms and status', async () => {
        await renderLoaded(booking({ id: 1, rooms: [room('Kitchen'), room('Pantry')] }), pastBooking({ id: 2 }));

        expect(within(upcoming()).getByRole('link', { name: 'Dec 28 Kitchen and Pantry Waiting for quote' })).toBeInTheDocument();
        expect(within(past()).getByRole('link', { name: 'Dec 1 Kitchen Completed' })).toBeInTheDocument();
    });

    it.each([
        ['SENT', 'Quote ready'],
        ['EXPIRED', 'Quote expired'],
    ] as const)('stops saying "waiting" once the quote is %s', async (quoteStatus, label) => {
        await renderLoaded(booking({ quoteStatus }));

        expect(within(upcoming()).getByText(label)).toBeInTheDocument();
        expect(screen.queryByText(BOOKING_STATUS.REQUESTED.label)).not.toBeInTheDocument();
    });

    it('crosses out the date of a cancelled visit only', async () => {
        await renderLoaded(pastBooking({ id: 1, date: '2026-12-02', status: 'CANCELLED' }), pastBooking({ id: 2 }));

        const [cancelled, completed] = linksIn(past()).map((link) => within(link));
        expect(cancelled.getByText('2')).toHaveClass('line-through');
        expect(completed.getByText('1')).not.toHaveClass('line-through');
    });

    it('counts the visits in each group on screen, without changing what the group is called', async () => {
        await renderLoaded(booking({ id: 1 }), booking({ id: 2 }), pastBooking({ id: 3 }));

        expect(within(upcoming()).getByRole('heading')).toHaveTextContent(`${INDEX_COPY.upcoming.title}2`);
        expect(within(upcoming()).getByRole('heading')).toHaveAccessibleName(INDEX_COPY.upcoming.title);
        expect(within(past()).getByRole('heading')).toHaveTextContent(`${INDEX_COPY.past.title}1`);
    });

    it('shows no count for an empty group', async () => {
        await renderLoaded(booking());
        expect(within(past()).getByRole('heading').textContent).toBe(INDEX_COPY.past.title);
    });
});

describe('Visits: opening one', () => {
    const three = [booking({ id: 3, date: '2027-01-12' }), booking({ id: 2 }), pastBooking({ id: 1 })];

    it('opens the next visit first, and marks it in the list', async () => {
        await renderLoaded(...three);

        expect(openDate()).toBe('2026-12-28T13:00:00');
        expect(currentLinks()).toEqual([linksIn(upcoming())[0]]);
    });

    it('opens the latest past visit when nothing is coming up', async () => {
        await renderLoaded(pastBooking({ id: 1, date: '2026-12-10' }), pastBooking({ id: 2 }));
        expect(openDate()).toBe('2026-12-10T13:00:00');
    });

    it('never opens a cancelled visit first while another is coming up', async () => {
        await renderLoaded(booking({ id: 1, date: '2027-01-12' }), booking({ id: 2, date: '2026-12-24', status: 'CANCELLED' }));
        expect(openDate()).toBe('2027-01-12T13:00:00');
    });

    it('swaps the details for the one picked, without asking the server again', async () => {
        await renderLoaded(...three);
        await userEvent.click(linksIn(past())[0]);

        expect(screen.getAllByRole('article')).toEqual([screen.getByRole('article', { name: 'Tuesday, December 1' })]);
        expect(currentLinks()).toEqual([linksIn(past())[0]]);
        expect(callsTo(fetchMock, BOOKINGS)).toHaveLength(1);
    });

    it('opens the visit in the address', async () => {
        await renderAt('?visit=3', ...three);

        expect(openDate()).toBe('2027-01-12T13:00:00');
        expect(currentLinks()).toEqual([linksIn(upcoming())[1]]);
    });

    it.each(['?visit=99', '?visit=abc', '?visit=', '?other=3'])('falls back to the next visit for %s', async (search) => {
        await renderAt(search, ...three);
        expect(openDate()).toBe('2026-12-28T13:00:00');
    });

    it('stays on the picked visit after a refresh moves it to the past', async () => {
        const { client } = await renderAt('?visit=3', ...three);
        await refreshWith(client, [200, [{ ...three[0], status: 'CANCELLED' }, ...three.slice(1)]]);

        await waitFor(() => expect(datesIn(past())).toContain('2027-01-12'));
        expect(openDate()).toBe('2027-01-12T13:00:00');
        expect(screen.queryByRole('list', { name: DETAILS_COPY.progress })).not.toBeInTheDocument();
    });
});

describe('Visits: details', () => {
    it.each([
        ['2026-12-23', 'Your next visit, today'],
        ['2026-12-24', 'Your next visit, tomorrow'],
        ['2026-12-25', 'Your next visit, in 2 days'],
        ['2027-01-02', 'Your next visit, in 10 days'],
    ])('counts the days to %s', async (date, text) => {
        await renderLoaded(booking({ date }));
        expect(within(details()).getByText(text)).toBeInTheDocument();
    });

    it('calls only the soonest visit the next one', async () => {
        await renderAt('?visit=1', booking({ id: 1, date: '2027-01-02' }), booking({ id: 2 }));
        expect(within(details()).getByText('Upcoming visit, in 10 days')).toBeInTheDocument();
    });

    it.each(Object.keys(BOOKING_STATUS) as BookingStatus[])('says where a past %s visit stands, with no countdown or steps', async (status) => {
        await renderLoaded(pastBooking({ status }));

        expect(within(details()).getByText(BOOKING_STATUS[status].label)).toBeInTheDocument();
        expect(within(details()).queryByText(/visit, /)).not.toBeInTheDocument();
        expect(screen.queryByRole('list', { name: DETAILS_COPY.progress })).not.toBeInTheDocument();
    });

    it.each([
        ['09:30:00', '9:30 am'],
        ['12:00:00', '12:00 pm'],
        ['13:00:00', '1:00 pm'],
    ])('gives the arrival time for %s', async (time, text) => {
        await renderLoaded(booking({ time }));

        expect(within(details()).getByText(DETAILS_COPY.arrival)).toBeInTheDocument();
        expect(within(details()).getByText(text)).toBeInTheDocument();
    });

    it('lists every room with its number of photos, and shows none of them', async () => {
        await renderLoaded(booking({ rooms: [room('Kitchen', 3), room('Pantry', 1), room('Attic', 0)] }));
        const rooms = within(details()).getByText(DETAILS_COPY.rooms).nextElementSibling!;

        expect([...rooms.children].map((row) => [...row.children].map(({ textContent }) => textContent))).toEqual([
            ['Kitchen', '3 photos'],
            ['Pantry', '1 photo'],
            ['Attic', '0 photos'],
        ]);
        expect(document.querySelector('main img')).not.toBeInTheDocument();
    });

    it.each([
        ['CANCELLED', true],
        ['COMPLETED', false],
    ] as const)('crosses out the date of a %s visit: %s', async (status, crossed) => {
        await renderLoaded(pastBooking({ status }));
        expect(details().querySelector('time')!.classList.contains('line-through')).toBe(crossed);
    });

    it('still gives the arrival time of a past visit', async () => {
        await renderLoaded(pastBooking());
        expect(within(details()).getByText('1:00 pm')).toBeInTheDocument();
    });

    it.each([
        ['a workplace, by name', 'Maple Dental', 'Maple Dental40 Oak Ave, New York, NY 10001'],
        ['a home', null, '40 Oak Ave, New York, NY 10001'],
    ])('says where the visit is for %s', async (_, businessName, text) => {
        await renderLoaded(booking({ businessName, visitAddress: '40 Oak Ave, New York, NY 10001' }));
        expect(within(details()).getByText(DETAILS_COPY.address).nextElementSibling!.textContent).toBe(text);
    });

    it('leaves the address out for an older booking without one', async () => {
        await renderLoaded(booking({ businessName: null, visitAddress: null }));
        expect(within(details()).queryByText(DETAILS_COPY.address)).not.toBeInTheDocument();
    });

    it("repeats the customer's note", async () => {
        await renderLoaded(booking({ customerNote: 'Please leave the desk as it is.' }));

        expect(within(details()).getByText(DETAILS_COPY.note)).toBeInTheDocument();
        expect(within(details()).getByText('Please leave the desk as it is.')).toBeInTheDocument();
    });

    it.each([null, ''])('leaves the note out when there is none (%j)', async (customerNote) => {
        await renderLoaded(booking({ customerNote }));
        expect(within(details()).queryByText(DETAILS_COPY.note)).not.toBeInTheDocument();
    });
});

describe('Visits: room photos', () => {
    const roomButton = (name: string) => within(details()).getByRole('button', { name: new RegExp(`^${name} `) });
    const photos = () => within(details()).queryAllByRole<HTMLImageElement>('img');

    it('starts closed, and opens every photo of the room that is clicked', async () => {
        await renderLoaded(booking({ rooms: [room('Kitchen', 3), room('Pantry', 1)] }));
        expect(roomButton('Kitchen')).toHaveAccessibleName('Kitchen 3 photos');
        expect(roomButton('Kitchen')).toHaveAttribute('aria-expanded', 'false');

        await userEvent.click(roomButton('Kitchen'));

        expect(roomButton('Kitchen')).toHaveAttribute('aria-expanded', 'true');
        expect(roomButton('Pantry')).toHaveAttribute('aria-expanded', 'false');
        expect(photos().map(({ src, alt }) => [src, alt])).toEqual([1, 2, 3].map((n) => [`https://photos.test/Kitchen-${n}`, DETAILS_COPY.photoAlt('Kitchen', n)]));
    });

    it('closes on a second click, and leaves the other rooms open', async () => {
        await renderLoaded(booking({ rooms: [room('Kitchen', 1), room('Pantry', 1)] }));
        await userEvent.click(roomButton('Kitchen'));
        await userEvent.click(roomButton('Pantry'));
        expect(photos()).toHaveLength(2);

        await userEvent.click(roomButton('Kitchen'));
        expect(photos().map(({ alt }) => alt)).toEqual([DETAILS_COPY.photoAlt('Pantry', 1)]);
    });

    it('works from the keyboard', async () => {
        await renderLoaded(booking());
        act(() => roomButton('Kitchen').focus());
        await userEvent.keyboard('{Enter}');
        expect(photos()).toHaveLength(2);

        await userEvent.keyboard(' ');
        expect(photos()).toEqual([]);
    });

    it('offers nothing to open for a room without photos', async () => {
        await renderLoaded(booking({ rooms: [room('Attic', 0)] }));

        expect(within(details()).getByText('Attic')).toBeInTheDocument();
        expect(within(details()).queryByRole('button', { name: /photo/ })).not.toBeInTheDocument();
    });

    it('ties each button to its own photos, even for two rooms with one name', async () => {
        await renderLoaded(booking({ rooms: [room('Bedroom', 1), room('Bedroom', 2)] }));
        const buttons = within(details()).getAllByRole('button', { name: /photo/ });
        expect(buttons[0]).not.toHaveAttribute('aria-controls');

        for (const button of buttons) await userEvent.click(button);

        const lists = buttons.map((button) => document.getElementById(button.getAttribute('aria-controls')!));
        expect(lists.map((list) => list?.querySelectorAll('img').length)).toEqual([1, 2]);
    });

    it('opens the next visit with its rooms closed', async () => {
        await renderLoaded(booking({ id: 1 }), pastBooking({ id: 2 }));
        await userEvent.click(roomButton('Kitchen'));
        await userEvent.click(linksIn(past())[0]);

        expect(roomButton('Kitchen')).toHaveAttribute('aria-expanded', 'false');
        expect(photos()).toEqual([]);
    });

    it('keeps the photos open when the visits refresh', async () => {
        const { client } = await renderLoaded(booking());
        await userEvent.click(roomButton('Kitchen'));
        await refreshWith(client, [200, [booking({ quoteStatus: 'SENT' })]]);

        await waitFor(() => expect(quoteLink()).toBeInTheDocument());
        expect(photos()).toHaveLength(2);
    });
});

describe('Visits: progress', () => {
    const currentSteps = () => steps().flatMap((step, i) => (step.getAttribute('aria-current') === 'step' ? [i] : []));
    const doneSteps = () => steps().flatMap((step, i) => (within(step).queryByText('(done)') ? [i] : []));
    const checkedSteps = () => steps().flatMap((step, i) => (step.querySelector('span[aria-hidden="true"] > svg') ? [i] : []));

    it.each([
        ['REQUESTED', { status: 'REQUESTED' }, 1],
        ['QUOTED', { status: 'REQUESTED', quoteStatus: 'SENT' }, 1],
        ['EXPIRED', { status: 'REQUESTED', quoteStatus: 'EXPIRED' }, 1],
        ['CONFIRMED', { status: 'CONFIRMED', quoteStatus: 'ACCEPTED' }, 2],
    ] as const)('lists the steps of a %s visit and explains only the current one', async (key, changes, current) => {
        await renderLoaded(booking(changes));
        const { titles, body } = VISIT_STEPS[key];

        expect(steps()).toHaveLength(titles.length);
        titles.forEach((title, i) => expect(within(steps()[i]).getByText(title)).toBeInTheDocument());
        expect(currentSteps()).toEqual([current]);
        expect(steps().flatMap((step, i) => (within(step).queryByText(body) ? [i] : []))).toEqual([current]);
    });

    it('checks off only the request while waiting for the quote', async () => {
        await renderLoaded(booking());

        expect(doneSteps()).toEqual([0]);
        expect(checkedSteps()).toEqual([0]);
    });

    // Regression: the status was easy to say twice, above the steps and in them.
    it.each([
        ['REQUESTED', { status: 'REQUESTED' }],
        ['QUOTED', { status: 'REQUESTED', quoteStatus: 'SENT' }],
        ['EXPIRED', { status: 'REQUESTED', quoteStatus: 'EXPIRED' }],
    ] as const)('says where a %s visit stands only once in the details', async (key, changes) => {
        await renderLoaded(booking(changes));
        expect(within(details()).getAllByText(VISIT_STEPS[key].titles[1])).toHaveLength(1);
    });

    it('checks off every step once confirmed', async () => {
        await renderLoaded(booking({ status: 'CONFIRMED' }));

        expect(doneSteps()).toEqual([0, 1]);
        expect(checkedSteps()).toEqual([0, 1, 2]);
    });

    it('moves on when the quote is accepted and the visits refresh', async () => {
        const { client } = await renderLoaded(booking());
        await refreshWith(client, [200, [booking({ status: 'CONFIRMED', quoteStatus: 'ACCEPTED' })]]);

        await waitFor(() => expect(currentSteps()).toEqual([2]));
        expect(within(upcoming()).getByText(BOOKING_STATUS.CONFIRMED.label)).toBeInTheDocument();
    });
});

describe('Visits: quotes', () => {
    // Regression: "/dashboard/quotes/7" would open the quote whose own id is 7, not the one for booking 7.
    it.each([
        ['an upcoming', booking({ id: 7, quoteStatus: 'SENT' })],
        ['a past', pastBooking({ id: 7, quoteStatus: 'ACCEPTED' })],
    ])('leads to the quote by the booking id, from %s visit', async (_, visit) => {
        await renderLoaded(visit);
        expect(quoteLink()).toHaveAttribute('href', '/dashboard/quotes/booking/7');
    });

    it('puts the link in the current step while the quote waits for an answer', async () => {
        await renderLoaded(booking({ quoteStatus: 'SENT' }));

        expect(within(details()).getAllByRole('link')).toHaveLength(1);
        expect(steps()[1]).toContainElement(quoteLink());
    });

    it.each([
        ['REQUESTED', 'EXPIRED'],
        ['CONFIRMED', 'ACCEPTED'],
    ] as const)('keeps one link outside the steps of a %s visit with an %s quote', async (status, quoteStatus) => {
        await renderLoaded(booking({ status, quoteStatus }));

        expect(within(details()).getAllByRole('link')).toEqual([quoteLink()]);
        steps().forEach((step) => expect(within(step).queryByRole('link')).not.toBeInTheDocument());
    });

    it.each([
        ['REQUESTED', 'SENT'],
        ['COMPLETED', 'ACCEPTED'],
        ['CANCELLED', 'DECLINED'],
    ] as const)('keeps the link on a past %s visit with a %s quote', async (status, quoteStatus) => {
        await renderLoaded(pastBooking({ status, quoteStatus }));
        expect(quoteLink()).toBeInTheDocument();
    });

    // Regression: every visit had the link, even with no quote to see yet.
    it.each([
        ['an upcoming', booking({ quoteStatus: null })],
        ['an upcoming', booking({ quoteStatus: undefined })],
        ['a cancelled', pastBooking({ status: 'CANCELLED', quoteStatus: null })],
    ])('has no link on %s visit that never got a quote', async (_, visit) => {
        await renderLoaded(visit);
        expect(quoteLink()).not.toBeInTheDocument();
    });

    it('names the day for screen readers', async () => {
        await renderLoaded(booking({ quoteStatus: 'SENT' }));
        expect(quoteLink()).toHaveAccessibleName(`${QUOTE_LINK_LABEL} for December 28`);
    });
});
