import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router';
import { toast } from 'sonner';
import { AVAILABILITY_ENDPOINT, CALENDAR_COPY } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { DASHBOARD_CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import type { DayAvailability } from '@/components/dashboard/hooks/use-availability';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { QUOTES_ENDPOINT } from '@/components/quotes/constants/quotes-constants';
import { BOOKINGS_ENDPOINT, CANCEL_COPY, CANCELLED_TOAST, CHANGE_ERROR, RESCHEDULE_COPY, RESCHEDULED_TOAST } from '@/components/visits/constants/visits-constants';
import { Visits } from '@/components/visits/visits';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const RESCHEDULE = `${BOOKINGS_ENDPOINT}/reschedule`;
const CANCEL = `${BOOKINGS_ENDPOINT}/1/cancel`;

const TUESDAY: DayAvailability = { date: '2026-12-29', slots: [{ id: 4, time: '09:00' }] };
const THURSDAY: DayAvailability = { date: '2026-12-31', slots: [{ id: 5, time: '11:00' }, { id: 6, time: '15:00' }] };

const booking = (changes: Partial<Booking> = {}): Booking => ({
    id: 1,
    date: '2026-12-28',
    time: '13:00:00',
    status: 'CONFIRMED',
    quoteStatus: 'ACCEPTED',
    customerNote: null,
    rooms: [{ name: 'Kitchen', imageUrls: [] }],
    ...changes,
});

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const CurrentUrl = () => {
    const { pathname, search } = useLocation();
    return <span data-testid='url'>{pathname + search}</span>;
};

const renderVisits = async (...bookings: Booking[]) => {
    routes[BOOKINGS_ENDPOINT] = [200, bookings];
    const view = renderWithProviders(<><CurrentUrl /><Visits /></>, { route: '/dashboard/visits' });
    await screen.findByRole('article');
    return view;
};

const openDialog = async ({ open, title }: { open: string; title: string }) => {
    await userEvent.click(screen.getByRole('button', { name: open }));
    return screen.findByRole('dialog', { name: title });
};
const openReschedule = () => openDialog(RESCHEDULE_COPY);
const openCancel = () => openDialog(CANCEL_COPY);

const press = async (name: string | RegExp) => userEvent.click(await within(screen.getByRole('dialog')).findByRole('button', { name }));
const pickThursdayAt = async (time: string) => {
    await press(/December 31,/);
    await press(time);
};
const moveToThursday = async () => {
    await openReschedule();
    await pickThursdayAt('11:00 am');
    await press(RESCHEDULE_COPY.confirm('11:00 am'));
};
const confirmCancel = async () => {
    await openCancel();
    await press(CANCEL_COPY.confirm);
};
const expectClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

beforeEach(() => {
    routes = { [AVAILABILITY_ENDPOINT]: [200, [TUESDAY, THURSDAY]] };
    fetchMock = stubFetch(routes);
    vi.spyOn(toast, 'success').mockReturnValue('');
    vi.spyOn(toast, 'info').mockReturnValue('');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('Changing a visit: who can', () => {
    it('offers both changes on a confirmed visit', async () => {
        await renderVisits(booking());

        expect(screen.getByRole('button', { name: RESCHEDULE_COPY.open })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: CANCEL_COPY.open })).toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it.each<[string, Partial<Booking>]>([
        ['waiting for a quote', { status: 'REQUESTED', quoteStatus: null }],
        ['whose quote is not accepted yet', { status: 'REQUESTED', quoteStatus: 'SENT' }],
        ['whose quote expired', { status: 'REQUESTED', quoteStatus: 'EXPIRED' }],
    ])('offers only to cancel a visit %s', async (_, changes) => {
        await renderVisits(booking(changes));

        expect(screen.getByRole('button', { name: CANCEL_COPY.open })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: RESCHEDULE_COPY.open })).not.toBeInTheDocument();
    });

    it.each<[string, Partial<Booking>]>([
        ['that is completed', { status: 'COMPLETED', date: '2026-12-01' }],
        ['that is cancelled', { status: 'CANCELLED' }],
        ['whose day has passed', { date: '2026-12-22' }],
    ])('offers neither on a visit %s', async (_, changes) => {
        await renderVisits(booking(changes));

        expect(screen.queryByRole('button', { name: RESCHEDULE_COPY.open })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: CANCEL_COPY.open })).not.toBeInTheDocument();
    });
});

describe('Rescheduling', () => {
    it('shows the current time and the open days, without any way to book a second visit', async () => {
        await renderVisits(booking());
        const dialog = await openReschedule();

        expect(dialog).toHaveAccessibleDescription(RESCHEDULE_COPY.body('Monday, December 28 at 1:00 pm'));
        expect(await within(dialog).findByRole('button', { name: /December 29,/ })).toBeInTheDocument();
        expect(within(dialog).getByText(CALENDAR_COPY.pickTime)).toBeInTheDocument();
        expect(within(dialog).queryByRole('link')).not.toBeInTheDocument();
    });

    it('sends nothing until the new time is confirmed', async () => {
        await renderVisits(booking());
        await openReschedule();
        await pickThursdayAt('11:00 am');
        await userEvent.keyboard('{Escape}');

        await expectClosed();
        expect(callsTo(fetchMock, RESCHEDULE)).toEqual([]);
    });

    it('sends the visit with its new day and time, then says when it is', async () => {
        await renderVisits(booking());
        routes[RESCHEDULE] = [204];
        await openReschedule();
        await pickThursdayAt('3:00 pm');
        routes[BOOKINGS_ENDPOINT] = [200, [booking({ date: '2026-12-31', time: '15:00:00' })]];
        await press(RESCHEDULE_COPY.confirm('3:00 pm'));

        await expectClosed();
        expect(callsTo(fetchMock, RESCHEDULE)).toEqual([['POST', { id: 1, newDate: '2026-12-31', newTime: '15:00' }]]);
        expect(toast.success).toHaveBeenCalledExactlyOnceWith(RESCHEDULED_TOAST.title, { description: RESCHEDULED_TOAST.description('Thursday, December 31 at 3:00 pm') });
        expect(await screen.findByRole('article', { name: 'Thursday, December 31' })).toBeInTheDocument();
    });

    it('stays on the moved visit when another one is now sooner', async () => {
        const other = booking({ id: 2, date: '2026-12-30' });
        await renderVisits(other, booking());
        routes[RESCHEDULE] = [204];
        await openReschedule();
        await pickThursdayAt('11:00 am');
        routes[BOOKINGS_ENDPOINT] = [200, [booking({ date: '2026-12-31', time: '11:00:00' }), other]];
        await press(RESCHEDULE_COPY.confirm('11:00 am'));

        expect(await screen.findByRole('article', { name: 'Thursday, December 31' })).toBeInTheDocument();
        expect(screen.getByTestId('url')).toHaveTextContent('/dashboard/visits?visit=1');
    });

    it('says when someone else took the time, and takes it off the calendar', async () => {
        await renderVisits(booking());
        routes[RESCHEDULE] = [409, { detail: 'That time is no longer available', code: 'CONFLICT' }];
        await openReschedule();
        await pickThursdayAt('11:00 am');
        routes[AVAILABILITY_ENDPOINT] = [200, [TUESDAY, { ...THURSDAY, slots: [THURSDAY.slots[1]] }]];
        await press(RESCHEDULE_COPY.confirm('11:00 am'));

        const dialog = within(screen.getByRole('dialog'));
        expect(await dialog.findByRole('alert')).toHaveTextContent('That time is no longer available');
        await waitFor(() => expect(dialog.queryByRole('button', { name: '11:00 am' })).not.toBeInTheDocument());
        expect(dialog.getByRole('button', { name: '3:00 pm' })).toBeInTheDocument();
        expect(toast.success).not.toHaveBeenCalled();
    });

    it('explains a visit that is too close to move, instead of showing days', async () => {
        await renderVisits(booking({ date: '2026-12-24' }));
        const dialog = await openReschedule();

        expect(dialog).toHaveAccessibleDescription(RESCHEDULE_COPY.late);
        expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
        expect(callsTo(fetchMock, AVAILABILITY_ENDPOINT)).toEqual([]);
    });
});

describe('Rescheduling: how many times', () => {
    it.each([1, 2])('says when %i moves are left', async (reschedulesLeft) => {
        await renderVisits(booking({ reschedulesLeft }));

        expect(await openReschedule()).toHaveAccessibleDescription(`${RESCHEDULE_COPY.body('Monday, December 28 at 1:00 pm')} ${RESCHEDULE_COPY.left(reschedulesLeft)}`);
    });

    it('leads to the contact page when none are left, instead of showing days', async () => {
        await renderVisits(booking({ reschedulesLeft: 0 }));
        const dialog = await openDialog({ open: RESCHEDULE_COPY.open, title: RESCHEDULE_COPY.limitTitle });

        expect(dialog).toHaveAccessibleDescription(RESCHEDULE_COPY.limit);
        expect(within(dialog).getByRole('link', { name: RESCHEDULE_COPY.contact })).toHaveAttribute('href', DASHBOARD_CONTACT_ROUTE);
        expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
        expect(callsTo(fetchMock, AVAILABILITY_ENDPOINT)).toEqual([]);
    });
});

describe('Cancelling', () => {
    it('promises the full deposit back a day or more ahead', async () => {
        await renderVisits(booking({ date: '2026-12-24', time: '14:00:00' }));
        const dialog = await openCancel();

        expect(dialog).toHaveAccessibleDescription(CANCEL_COPY.body('Thursday, December 24 at 2:00 pm'));
        expect(within(dialog).getByText(CANCEL_COPY.free)).toBeInTheDocument();
        expect(within(dialog).queryByText(CANCEL_COPY.late)).not.toBeInTheDocument();
    });

    it('warns about the fee less than 24 hours ahead', async () => {
        await renderVisits(booking({ date: '2026-12-24', time: '13:59:00' }));
        const dialog = await openCancel();

        expect(within(dialog).getByText(CANCEL_COPY.late)).toHaveTextContent('up to $35');
        expect(within(dialog).queryByText(CANCEL_COPY.free)).not.toBeInTheDocument();
    });

    it.each([
        ['days ahead', '2026-12-28'],
        ['less than 24 hours ahead', '2026-12-24'],
    ])('says cancelling a request is free %s, without mentioning a deposit', async (_, date) => {
        await renderVisits(booking({ date, status: 'REQUESTED', quoteStatus: null }));
        const dialog = await openCancel();

        expect(within(dialog).getByText(CANCEL_COPY.unpaid)).toBeInTheDocument();
        expect(within(dialog).queryByText(CANCEL_COPY.free)).not.toBeInTheDocument();
        expect(within(dialog).queryByText(CANCEL_COPY.late)).not.toBeInTheDocument();
    });

    it('sends nothing when they keep the visit', async () => {
        await renderVisits(booking());
        await openCancel();
        await press(CANCEL_COPY.keep);

        await expectClosed();
        expect(callsTo(fetchMock, CANCEL)).toEqual([]);
    });

    it('cancels once, reports the refund, and keeps showing that visit', async () => {
        const other = booking({ id: 2, date: '2026-12-30' });
        await renderVisits(other, booking());
        routes[CANCEL] = [200, { fee: 0, refund: 70 }];
        await openCancel();
        routes[BOOKINGS_ENDPOINT] = [200, [other, booking({ status: 'CANCELLED' })]];
        await press(CANCEL_COPY.confirm);

        await expectClosed();
        expect(callsTo(fetchMock, CANCEL)).toEqual([['POST', undefined]]);
        expect(toast.info).toHaveBeenCalledExactlyOnceWith(CANCELLED_TOAST.title, { description: CANCELLED_TOAST.refund('$70') });
        await waitFor(() => expect(screen.queryByRole('button', { name: CANCEL_COPY.open })).not.toBeInTheDocument());
        expect(screen.getByRole('article', { name: 'Monday, December 28' })).toBeInTheDocument();
        expect(screen.getByTestId('url')).toHaveTextContent('/dashboard/visits?visit=1');
    });

    it('reports the fee the server charged', async () => {
        await renderVisits(booking({ date: '2026-12-24' }));
        routes[CANCEL] = [200, { fee: 35, refund: 14.9 }];
        await confirmCancel();

        await waitFor(() => expect(toast.info).toHaveBeenCalledExactlyOnceWith(CANCELLED_TOAST.title, { description: CANCELLED_TOAST.partial('$35', '$14.90') }));
    });
});

describe.each([
    { name: 'Rescheduling', copy: RESCHEDULE_COPY, endpoint: RESCHEDULE, reply: [204] as Reply, submit: moveToThursday },
    { name: 'Cancelling', copy: CANCEL_COPY, endpoint: CANCEL, reply: [200, { fee: 0, refund: 70 }] as Reply, submit: confirmCancel },
])('$name: sending', ({ copy, endpoint, reply, submit }) => {
    it('stays open while sending, and sends only once', async () => {
        await renderVisits(booking());
        routes[endpoint] = 'never';
        await submit();
        await press(copy.pending);
        await userEvent.keyboard('{Escape}');

        expect(within(screen.getByRole('dialog')).getByRole('button', { name: copy.pending })).toHaveAttribute('aria-busy', 'true');
        expect(callsTo(fetchMock, endpoint)).toHaveLength(1);
    });

    it.each<[string, Reply | undefined, string]>([
        ['shows why the server refused', [400, { detail: 'The reason from the server', code: 'BAD_REQUEST' }], 'The reason from the server'],
        ['shows a conflict', [409, { detail: 'Please try again in a minute', code: 'CONFLICT' }], 'Please try again in a minute'],
        ['hides what broke on the server', [500, { detail: 'Internal server error' }], CHANGE_ERROR],
        ['explains a lost connection', undefined, CHANGE_ERROR],
    ])('%s', async (_, failure, message) => {
        await renderVisits(booking());
        if (failure) routes[endpoint] = failure;
        await submit();

        expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(message);
        expect(toast.success).not.toHaveBeenCalled();
        expect(toast.info).not.toHaveBeenCalled();
    });

    it('forgets the last failure when opened again', async () => {
        await renderVisits(booking());
        routes[endpoint] = [500, {}];
        await submit();
        await within(screen.getByRole('dialog')).findByRole('alert');
        await userEvent.keyboard('{Escape}');
        await expectClosed();
        const dialog = await openDialog(copy);

        expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
    });

    it('checks the 24 hours when opened, not when the page loaded', async () => {
        await renderVisits(booking());
        vi.setSystemTime(new Date(2026, 11, 27, 14, 0));

        expect(await openDialog(copy)).toHaveTextContent(copy.late);
    });

    it('refreshes the visits, open times and quotes', async () => {
        const { client } = await renderVisits(booking());
        const quoteKey = [QUOTES_ENDPOINT, 'booking/1'];
        client.setQueryData(quoteKey, {});
        const invalidate = vi.spyOn(client, 'invalidateQueries');
        routes[endpoint] = reply;
        await submit();
        await expectClosed();

        expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([[BOOKINGS_ENDPOINT], [AVAILABILITY_ENDPOINT], [QUOTES_ENDPOINT]]);
        expect(client.getQueryState(quoteKey)?.isInvalidated).toBe(true);
        await waitFor(() => expect(client.getQueryState([BOOKINGS_ENDPOINT])).toMatchObject({ isInvalidated: false, fetchStatus: 'idle', status: 'success' }));
    });
});
