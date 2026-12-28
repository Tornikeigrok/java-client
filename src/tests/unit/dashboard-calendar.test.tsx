import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardCalendar } from '@/components/dashboard/components/dashboard-calendar';
import { ADD_ADDRESS_ROUTE } from '@/components/dashboard/constants/dashboard-address-constants';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY, MAX_DAY_DOTS, VERIFY_EMAIL_ROUTE } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, VISITS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { DayAvailability } from '@/components/dashboard/hooks/use-availability';
import type { Booking, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { ME_QUERY_KEY, type SignInResponse } from '@/components/auth/hooks/use-login';
import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';
import { noAddress, testAddress } from '../utils/address';
import { createTestClient, renderWithProviders } from '../utils/render';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { testUser } from '../utils/user';

// The clock stands at Wednesday, December 23, 2026, 2:00 pm, so the 8:00 am slot below has already passed.
const TODAY: DayAvailability = { date: '2026-12-23', slots: [{ id: 1, time: '08:00' }, { id: 2, time: '15:30' }, { id: 3, time: '17:30' }] };
const THURSDAY: DayAvailability = { date: '2026-12-24', slots: [{ id: 4, time: '09:00' }] };
const MONDAY: DayAvailability = { date: '2026-12-28', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '13:00' }] };
const JANUARY: DayAvailability = { date: '2027-01-08', slots: [{ id: 7, time: '08:00' }, { id: 8, time: '12:00' }, { id: 9, time: '17:00' }] };
const DAYS = [TODAY, THURSDAY, MONDAY, JANUARY];

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderCalendar = (availability: Reply = [200, DAYS], user: SignInResponse = testUser) => {
    routes[AVAILABILITY_ENDPOINT] = availability;
    routes['/api/auth/validate'] = [200, user];
    const client = createTestClient();
    client.setQueryData(ME_QUERY_KEY, user);
    return renderWithProviders(<DashboardCalendar />, { route: '/dashboard', client });
};

// Renders and waits for the open days to arrive.
const renderLoaded = async (days = DAYS, user = testUser) => {
    const view = renderCalendar([200, days], user);
    await screen.findByRole('heading', { level: 3 });
    return view;
};

// Someone else books in the meantime: the API answers differently and the calendar refetches.
const refetchWith = async ({ client }: Awaited<ReturnType<typeof renderLoaded>>, days: DayAvailability[]) => {
    routes[AVAILABILITY_ENDPOINT] = [200, days];
    await act(() => client.invalidateQueries({ queryKey: [AVAILABILITY_ENDPOINT] }));
};

const grid = () => within(screen.getByRole('table'));
const dayButton = (name: string) => grid().getByRole('button', { name: new RegExp(`${name},`) });
const timeButton = (name: string) => screen.getByRole('button', { name });
const bookLink = () => screen.queryByRole('link', { name: /^Book/ });
const next = () => screen.getByRole('button', { name: 'Next month' });
const previous = () => screen.getByRole('button', { name: 'Previous month' });
const expectPanelDay = (weekday: string, date: string) =>
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(new RegExp(`^${weekday},\\s*${date}$`));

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

describe('DashboardCalendar: loading, empty and failed', () => {
    it('shows the current month and a short message while loading', () => {
        renderCalendar('never');

        expect(screen.getByRole('status')).toHaveTextContent(CALENDAR_COPY.loading);
        expect(screen.getByRole('table', { name: 'December 2026' })).toBeInTheDocument();
        expect(grid().queryByRole('button')).not.toBeInTheDocument();
    });

    it('asks the availability endpoint once', async () => {
        await renderLoaded();
        expect(callsTo(fetchMock, AVAILABILITY_ENDPOINT)).toEqual([['GET', undefined]]);
    });

    it.each([
        ['no days at all', []],
        ['only times that have passed', [{ date: '2026-12-23', slots: [{ id: 1, time: '08:00' }] }]],
    ])('says so when nothing is open: %s', async (_, days) => {
        renderCalendar([200, days]);

        expect(await screen.findByText(CALENDAR_COPY.empty.title)).toBeInTheDocument();
        expect(screen.queryByText(CALENDAR_COPY.legend)).not.toBeInTheDocument();
        expect(next()).toBeDisabled();
        expect(previous()).toBeDisabled();
    });

    it('offers another try after a failure, and recovers', async () => {
        renderCalendar([500, {}]);
        const retry = await screen.findByRole('button', { name: CALENDAR_COPY.error.retry });
        expect(screen.getByText(CALENDAR_COPY.error.title)).toBeInTheDocument();

        routes[AVAILABILITY_ENDPOINT] = [200, DAYS];
        await userEvent.click(retry);

        expect(await screen.findByText(CALENDAR_COPY.next)).toBeInTheDocument();
        expect(screen.queryByText(CALENDAR_COPY.error.title)).not.toBeInTheDocument();
    });

    it('goes back to the loading message while trying again', async () => {
        renderCalendar([500, {}]);
        const retry = await screen.findByRole('button', { name: CALENDAR_COPY.error.retry });
        routes[AVAILABILITY_ENDPOINT] = 'never';
        await userEvent.click(retry);

        expect(await screen.findByText(CALENDAR_COPY.loading)).toBeInTheDocument();
        expect(screen.queryByText(CALENDAR_COPY.error.title)).not.toBeInTheDocument();
    });

    it('keeps the open days on screen when a later refresh fails', async () => {
        const { client } = await renderLoaded();
        routes[AVAILABILITY_ENDPOINT] = [500, {}];
        await act(() => client.invalidateQueries({ queryKey: [AVAILABILITY_ENDPOINT] }));

        expectPanelDay('Wednesday', 'December 23');
        expect(screen.queryByText(CALENDAR_COPY.error.title)).not.toBeInTheDocument();
    });
});

describe('DashboardCalendar: month grid', () => {
    it('makes only the open days selectable, and says how many times each has', async () => {
        await renderLoaded();

        expect(grid().getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
            'Wednesday, December 23, 2 open times',
            'Thursday, December 24, 1 open time',
            'Monday, December 28, 2 open times',
        ]);
        expect(grid().getByText('25').closest('button')).toBeNull();
    });

    it('puts days under the right weekday', async () => {
        await renderLoaded();
        const columns = grid().getAllByRole('columnheader').map((th) => th.textContent);

        expect(columns).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
        expect(columns[dayButton('December 23').closest('td')!.cellIndex]).toBe('Wed');
        expect(columns[dayButton('December 28').closest('td')!.cellIndex]).toBe('Mon');
    });

    it.each([
        ['with openings', DAYS],
        ['without openings', [THURSDAY]],
    ])('marks today, and only today, %s', async (_, days) => {
        await renderLoaded(days);
        const current = screen.getByRole('table').querySelectorAll('[aria-current="date"]');

        expect(current).toHaveLength(1);
        expect(current[0]).toHaveTextContent('23');
    });

    it('shows a dot for each open time, up to the limit', async () => {
        const slotsOf = (count: number) => Array.from({ length: count }, (_, i) => ({ id: i + 1, time: `${String(i + 9).padStart(2, '0')}:00` }));
        await renderLoaded([
            { date: '2026-12-24', slots: slotsOf(1) },
            { date: '2026-12-28', slots: slotsOf(MAX_DAY_DOTS) },
            { date: '2026-12-29', slots: slotsOf(MAX_DAY_DOTS + 2) },
        ]);
        const dots = (name: string) => dayButton(name).querySelectorAll('[aria-hidden="true"] > span').length;

        expect(dots('December 24')).toBe(1);
        expect(dots('December 28')).toBe(MAX_DAY_DOTS);
        expect(dots('December 29')).toBe(MAX_DAY_DOTS);
        expect(screen.getByText(CALENDAR_COPY.legend)).toBeInTheDocument();
    });
});

describe('DashboardCalendar: visits already booked', () => {
    const visit = (date: string, status: BookingStatus = 'CONFIRMED'): Booking => ({ id: 1, date, time: '09:00:00', status, customerNote: null, rooms: [] });
    const cell = (day: string) => grid().getByText(day).closest('td');

    it('marks a day with a visit, open or not, and explains the mark', async () => {
        routes['/api/bookings'] = [200, [visit('2026-12-30'), visit('2026-12-28', 'REQUESTED')]];
        await renderLoaded();

        expect(await grid().findByRole('button', { name: `Monday, December 28, 2 open times, ${CALENDAR_COPY.legendVisit}` })).toBeInTheDocument();
        expect(cell('30')).toHaveTextContent(CALENDAR_COPY.legendVisit);
        expect(cell('29')).not.toHaveTextContent(CALENDAR_COPY.legendVisit);
        expect(screen.getAllByText(CALENDAR_COPY.legendVisit)).toHaveLength(2);
    });

    it('leaves out past and cancelled visits', async () => {
        routes['/api/bookings'] = [200, [visit('2026-12-30', 'CANCELLED'), visit('2026-12-01', 'COMPLETED')]];
        const { client } = await renderLoaded();
        await waitFor(() => expect(client.getQueryState(['/api/bookings'])?.status).toBe('success'));

        expect(screen.queryByText(CALENDAR_COPY.legendVisit)).not.toBeInTheDocument();
    });
});

describe('DashboardCalendar: changing month', () => {
    it('stops at the current month and at the last month with openings', async () => {
        await renderLoaded();
        expect(previous()).toBeDisabled();

        await userEvent.click(next());
        expect(screen.getByRole('table', { name: 'January 2027' })).toBeInTheDocument();
        expect(next()).toBeDisabled();

        await userEvent.click(previous());
        expect(screen.getByRole('table', { name: 'December 2026' })).toBeInTheDocument();
    });

    it('keeps the chosen day while browsing other months', async () => {
        await renderLoaded();
        await userEvent.click(next());

        expectPanelDay('Wednesday', 'December 23');
        expect(dayButton('January 8')).toHaveAttribute('aria-pressed', 'false');
    });

    it('opens on the month of the next opening, even if that is not this month', async () => {
        await renderLoaded([JANUARY]);

        expect(screen.getByRole('table', { name: 'January 2027' })).toBeInTheDocument();
        expect(previous()).toBeEnabled();
    });
});

describe('DashboardCalendar: choosing a day', () => {
    it('starts on the next opening, with no time picked', async () => {
        await renderLoaded();

        expect(screen.getByText(CALENDAR_COPY.next)).toBeInTheDocument();
        expectPanelDay('Wednesday', 'December 23');
        expect(dayButton('December 23')).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText(CALENDAR_COPY.pickTime)).toBeInTheDocument();
        expect(bookLink()).not.toBeInTheDocument();
    });

    it('never offers a time that has already passed today', async () => {
        await renderLoaded();

        expect(screen.queryByRole('button', { name: '8:00 am' })).not.toBeInTheDocument();
        expect(timeButton('3:30 pm')).toBeInTheDocument();
    });

    it('shows the day that was clicked, and selects only that one', async () => {
        await renderLoaded();
        await userEvent.click(dayButton('December 28'));

        expectPanelDay('Monday', 'December 28');
        expect(screen.getByText(CALENDAR_COPY.chosen)).toBeInTheDocument();
        expect(grid().getAllByRole('button', { pressed: true })).toEqual([dayButton('December 28')]);
    });

    it('groups times by part of the day, with noon in the afternoon and 5 pm in the evening', async () => {
        await renderLoaded([JANUARY]);
        const timesIn = (part: string) => within(screen.getByRole('group', { name: part })).getAllByRole('button').map((b) => b.textContent);

        expect(timesIn('Morning')).toEqual(['8:00 am']);
        expect(timesIn('Afternoon')).toEqual(['12:00 pm']);
        expect(timesIn('Evening')).toEqual(['5:00 pm']);
    });

    it('leaves out parts of the day with nothing open', async () => {
        await renderLoaded([THURSDAY]);
        expect(screen.getAllByRole('group').map((group) => group.getAttribute('aria-label'))).toEqual(['Morning']);
    });

    it('works from the keyboard', async () => {
        await renderLoaded();
        const user = userEvent.setup();

        act(() => dayButton('December 24').focus());
        await user.keyboard('{Enter}');
        act(() => timeButton('9:00 am').focus());
        await user.keyboard(' ');

        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=4`);
    });
});

describe('DashboardCalendar: picking a time', () => {
    it('links to booking with the picked slot, and follows a change of mind', async () => {
        await renderLoaded();

        await userEvent.click(timeButton('3:30 pm'));
        expect(bookLink()).toHaveAccessibleName('Book 3:30 pm');
        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=2`);

        await userEvent.click(timeButton('5:30 pm'));
        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=3`);
        expect(timeButton('3:30 pm')).toHaveAttribute('aria-pressed', 'false');
    });

    it('forgets the time when another day is chosen', async () => {
        await renderLoaded();
        await userEvent.click(timeButton('3:30 pm'));
        await userEvent.click(dayButton('December 24'));

        expect(bookLink()).not.toBeInTheDocument();
        expect(timeButton('9:00 am')).toHaveAttribute('aria-pressed', 'false');
    });

    it('sends unverified customers to verify their email instead, even with a time picked', async () => {
        await renderLoaded(DAYS, { ...testUser, verified: false });
        await userEvent.click(timeButton('3:30 pm'));

        expect(bookLink()).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: CALENDAR_COPY.verify })).toHaveAttribute('href', VERIFY_EMAIL_ROUTE);
    });

    it('sends verified customers without an address to add one, even with a time picked', async () => {
        await renderLoaded(DAYS, { ...testUser, ...noAddress });
        await userEvent.click(timeButton('3:30 pm'));

        expect(bookLink()).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: CALENDAR_COPY.address })).toHaveAttribute('href', ADD_ADDRESS_ROUTE);
    });

    it('asks for the email before the address when both are missing', async () => {
        await renderLoaded(DAYS, { ...testUser, ...noAddress, verified: false });

        expect(screen.getByRole('link', { name: CALENDAR_COPY.verify })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: CALENDAR_COPY.address })).not.toBeInTheDocument();
    });

    it('books for customers with an address', async () => {
        await renderLoaded(DAYS, { ...testUser, ...testAddress });
        await userEvent.click(timeButton('3:30 pm'));

        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=2`);
    });
});

describe('DashboardCalendar: someone else books first', () => {
    it('drops a picked time that is gone, so it can no longer be booked', async () => {
        const view = await renderLoaded();
        await userEvent.click(timeButton('3:30 pm'));
        await refetchWith(view, [{ ...TODAY, slots: [TODAY.slots[2]] }, THURSDAY]);

        expect(await screen.findByText(CALENDAR_COPY.pickTime)).toBeInTheDocument();
        expect(bookLink()).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: '3:30 pm' })).not.toBeInTheDocument();
    });

    it('keeps the picked time when other times change', async () => {
        const view = await renderLoaded();
        await userEvent.click(timeButton('3:30 pm'));
        await refetchWith(view, [{ ...TODAY, slots: [TODAY.slots[1]] }]);

        expect(await screen.findByText('1 open time')).toBeInTheDocument();
        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=2`);
    });

    it('goes back to the next opening when the chosen day fills up', async () => {
        const view = await renderLoaded();
        await userEvent.click(dayButton('December 28'));
        await refetchWith(view, [TODAY, THURSDAY]);

        expect(await screen.findByText(CALENDAR_COPY.next)).toBeInTheDocument();
        expectPanelDay('Wednesday', 'December 23');
    });

    it('does not strand the customer on a month that no longer has openings', async () => {
        const view = await renderLoaded();
        await userEvent.click(next());
        await refetchWith(view, [TODAY]);

        expect(await screen.findByRole('table', { name: 'December 2026' })).toBeInTheDocument();
    });
});

describe('DashboardCalendar: structure', () => {
    it('is a named region under an h2, leaving the h1 to the welcome', async () => {
        await renderLoaded();
        const name = `${CALENDAR_COPY.title} ${CALENDAR_COPY.accent}`;

        expect(screen.getByRole('region', { name })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    });

    it('announces the chosen day to screen readers', async () => {
        await renderLoaded();
        await userEvent.click(dayButton('December 28'));

        expect(screen.getByRole('status')).toHaveTextContent(/Monday,\s*December 28/);
    });
});

describe('DashboardCalendar: too many open requests', () => {
    const ready = { ...testUser, ...testAddress };
    const requests = (count: number, changes: Partial<Booking> = {}): Booking[] =>
        Array.from({ length: count }, (_, id) => ({ id, date: '2027-01-19', time: '09:00:00', status: 'REQUESTED', customerNote: null, rooms: [], ...changes }));
    const requestsLink = () => screen.queryByRole('link', { name: CALENDAR_COPY.requests });

    it('explains the limit and leads to the visits, even once a time is picked', async () => {
        routes['/api/bookings'] = [200, requests(MAX_OPEN_REQUESTS)];
        await renderLoaded(DAYS, ready);
        await waitFor(() => expect(requestsLink()).toHaveAttribute('href', VISITS_ROUTE));
        expect(screen.getByText(CALENDAR_COPY.requestsNote)).toBeInTheDocument();

        await userEvent.click(dayButton('December 28'));
        await userEvent.click(timeButton('11:00 am'));

        expect(requestsLink()).toBeInTheDocument();
        expect(bookLink()).not.toBeInTheDocument();
    });

    it.each([
        ['one request fewer', requests(MAX_OPEN_REQUESTS - 1)],
        ['confirmed visits', requests(MAX_OPEN_REQUESTS, { status: 'CONFIRMED' })],
        ['requests whose day has passed', requests(MAX_OPEN_REQUESTS, { date: '2026-12-01' })],
    ])('still books with %s', async (_, bookings) => {
        routes['/api/bookings'] = [200, bookings];
        const { client } = await renderLoaded(DAYS, ready);
        await waitFor(() => expect(client.getQueryData(['/api/bookings'])).toEqual(bookings));
        await userEvent.click(dayButton('December 28'));
        await userEvent.click(timeButton('11:00 am'));

        expect(bookLink()).toHaveAttribute('href', `${BOOK_VISIT_ROUTE}?slot=5`);
        expect(requestsLink()).not.toBeInTheDocument();
        expect(screen.queryByText(CALENDAR_COPY.requestsNote)).not.toBeInTheDocument();
    });

    it('opens booking again once a request is gone', async () => {
        routes['/api/bookings'] = [200, requests(MAX_OPEN_REQUESTS)];
        const { client } = await renderLoaded(DAYS, ready);
        await waitFor(() => expect(requestsLink()).toBeInTheDocument());

        routes['/api/bookings'] = [200, requests(MAX_OPEN_REQUESTS - 1)];
        await act(() => client.invalidateQueries({ queryKey: ['/api/bookings'] }));

        await waitFor(() => expect(requestsLink()).not.toBeInTheDocument());
    });
});
