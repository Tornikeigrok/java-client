import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { BALANCE_STATUS, COMPLETE_VISIT_ERRORS, QUOTE_FORM_COPY as FORM, QUOTE_FORM_ERRORS as ERRORS, QUOTE_REVIEW_COPY as COPY, QUOTE_REVIEW_META, VISIT_BALANCE_COPY as BALANCE } from '@/admin/constants/quote-review-constants';
import type { BookingReview } from '@/admin/hooks/use-get-booking';
import { QuoteReview } from '@/admin/quote-review';
import { BOOKING_STATUS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

const BOOKING = '/api/admin/display-booking/7';
const SEND = '/api/admin/send-quote/7';
const COMPLETE = '/api/admin/complete-visit/7';

const review = (changes: Partial<BookingReview> = {}): BookingReview => ({
    id: 7,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@example.com',
    date: '2027-01-19',
    time: '14:00:00',
    status: 'REQUESTED',
    customerNote: 'Ring twice',
    balance: null,
    rooms: [
        { name: 'Kitchen', imageUrls: ['https://photos.test/k1', 'https://photos.test/k2'] },
        { name: 'Attic', imageUrls: ['https://photos.test/a1'] },
    ],
    ...changes,
});

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const renderReview = (reply: Reply) => {
    routes[BOOKING] = reply;
    return renderWithProviders(
        <Routes>
            <Route path='/quote-review/:bookingId' element={<QuoteReview />} />
        </Routes>,
        { route: '/quote-review/7' },
    );
};
const renderLoaded = async (changes: Partial<BookingReview> = {}) => {
    const view = renderReview([200, review(changes)]);
    await screen.findByRole('heading', { level: 1 });
    return view;
};

const price = () => screen.getByLabelText(FORM.price);
const lastDay = () => screen.getByLabelText(FORM.expiresOn);
const note = () => screen.getByLabelText(FORM.note);
const submit = () => userEvent.click(screen.getByRole('button', { name: FORM.submit }));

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

describe('Quote review: the booking', () => {
    it('shows who booked, when, and what they wrote', async () => {
        await renderLoaded();

        expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
        expect(screen.getByText(COPY.booking(7))).toBeInTheDocument();
        expect(document.querySelector('time')).toHaveTextContent('Tuesday, January 19, 2027, 2:00 pm');
        expect(document.querySelector('time')).toHaveAttribute('datetime', '2027-01-19T14:00:00');
        expect(screen.getByRole('link', { name: 'jane@example.com' })).toHaveAttribute('href', 'mailto:jane@example.com');
        expect(screen.getByText('Ring twice')).toBeInTheDocument();
        expect(callsTo(fetchMock, BOOKING)).toEqual([['GET', undefined]]);
    });

    it('shows the workplace and where to go', async () => {
        await renderLoaded({ businessName: 'Maple Dental', visitAddress: '40 Oak Ave, New York, NY 10001' });

        expect(screen.getByText(COPY.workplace).nextElementSibling).toHaveTextContent('Maple Dental');
        expect(screen.getByText(COPY.address).nextElementSibling).toHaveTextContent('40 Oak Ave, New York, NY 10001');
    });

    it('shows only the address for a home', async () => {
        await renderLoaded({ businessName: null, visitAddress: '12 Main St, New York, NY 10001' });

        expect(screen.getByText('12 Main St, New York, NY 10001')).toBeInTheDocument();
        expect(screen.queryByText(COPY.workplace)).not.toBeInTheDocument();
    });

    it('leaves the address out when the booking has none', async () => {
        await renderLoaded({ businessName: null, visitAddress: null });
        expect(screen.queryByText(COPY.address)).not.toBeInTheDocument();
    });

    it.each([null, '', '  \n '])('says so when the note is %j', async (customerNote) => {
        await renderLoaded({ customerNote });
        expect(screen.getByText(COPY.noNote)).toBeInTheDocument();
    });

    it('shows every photo of every room, each opening full size in a new tab', async () => {
        await renderLoaded();
        const rooms = within(screen.getByRole('region', { name: /^Rooms/ }));

        expect(rooms.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent)).toEqual(['Kitchen', 'Attic']);
        expect(rooms.getAllByRole('img').map((img) => [img.getAttribute('alt'), img.getAttribute('src')])).toEqual([
            [COPY.photoAlt('Kitchen', 1), 'https://photos.test/k1'],
            [COPY.photoAlt('Kitchen', 2), 'https://photos.test/k2'],
            [COPY.photoAlt('Attic', 1), 'https://photos.test/a1'],
        ]);
        rooms.getAllByRole('img').forEach((img) => expect(img).toHaveAttribute('loading', 'lazy'));
        rooms.getAllByRole('link').forEach((link) => {
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noreferrer');
            expect(link).toHaveAccessibleName(expect.stringContaining(COPY.opensInNewTab));
        });
    });

    it('has its own title and stays out of search results', async () => {
        await renderLoaded();

        expect(document.title).toBe(QUOTE_REVIEW_META.title);
        expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });

    it('shows a short message while loading', () => {
        renderReview('never');

        expect(screen.getByRole('status')).toHaveTextContent(COPY.loading);
        expect(screen.queryByRole('form')).not.toBeInTheDocument();
    });

    it('says why a booking could not be loaded, and recovers on another try', async () => {
        renderReview([404, { message: 'Booking not found' }]);

        expect(await screen.findByRole('alert')).toHaveTextContent('Booking not found');
        expect(screen.getByRole('heading', { level: 1, name: COPY.error.title })).toBeInTheDocument();

        routes[BOOKING] = [200, review()];
        await userEvent.click(screen.getByRole('button', { name: COPY.error.retry }));

        expect(await screen.findByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    it('offers to send a quote for a requested visit', async () => {
        await renderLoaded();

        expect(screen.getByText(BOOKING_STATUS.REQUESTED.label)).toBeInTheDocument();
        expect(screen.getByRole('form', { name: FORM.title })).toBeInTheDocument();
    });

    it.each(['CONFIRMED', 'COMPLETED', 'CANCELLED'] as const)('only shows a %s visit, with no quote to send', async (status) => {
        await renderLoaded({ status });

        expect(screen.getByText(BOOKING_STATUS[status].label)).toBeInTheDocument();
        expect(screen.queryByRole('form')).not.toBeInTheDocument();
    });
});

describe('Quote review: sending a quote', () => {
    it('starts with a week to accept, and no days to pick outside today and the visit', async () => {
        await renderLoaded();

        expect(lastDay()).toHaveValue('2026-12-30');
        expect(lastDay()).toHaveAttribute('min', '2026-12-23');
        expect(lastDay()).toHaveAttribute('max', '2027-01-19');
        expect(price()).toHaveValue('');
    });

    it('starts with the visit day when the visit is sooner than that', async () => {
        await renderLoaded({ date: '2026-12-26' });
        expect(lastDay()).toHaveValue('2026-12-26');
    });

    it('sends the price as a number, the note trimmed, and the end of the last day', async () => {
        routes[SEND] = [201];
        await renderLoaded();
        await userEvent.type(price(), '249.50');
        await userEvent.type(note(), ' Two hours ');
        await submit();

        expect(await screen.findByText(FORM.sent.title)).toBeInTheDocument();
        expect(callsTo(fetchMock, SEND)).toEqual([
            ['POST', { price: 249.5, organizerNote: 'Two hours', expiresAt: new Date(2026, 11, 30, 23, 59).toISOString() }],
        ]);
    });

    // Regression: the API refuses a quote that is still open once the visit has started.
    it('closes the quote when the visit starts, if that is the last day', async () => {
        routes[SEND] = [201];
        await renderLoaded();
        await userEvent.type(price(), '100');
        fireEvent.change(lastDay(), { target: { value: '2027-01-19' } });
        await submit();

        await screen.findByText(FORM.sent.title);
        expect(callsTo(fetchMock, SEND)).toEqual([['POST', expect.objectContaining({ expiresAt: new Date(2027, 0, 19, 14, 0).toISOString() })]]);
    });

    it('replaces the form once sent, and says where the quote went', async () => {
        routes[SEND] = [201];
        await renderLoaded();
        await userEvent.type(price(), '100');
        await submit();

        expect(await screen.findByText(FORM.sent.body('jane@example.com'))).toBeInTheDocument();
        expect(screen.queryByRole('form')).not.toBeInTheDocument();
    });

    it.each(['', '0', '10.999', 'free'])('does not send a price of %j, and points at it', async (value) => {
        await renderLoaded();
        if (value) await userEvent.type(price(), value);
        await submit();

        expect(await screen.findByText(ERRORS.price)).toBeInTheDocument();
        expect(price()).toBeInvalid();
        expect(price()).toHaveAccessibleDescription(ERRORS.price);
        expect(price()).toHaveFocus();
        expect(callsTo(fetchMock, SEND)).toEqual([]);
    });

    it.each([
        ['', ERRORS.expiresOn],
        ['2026-12-22', ERRORS.expired],
        ['2027-01-20', ERRORS.afterVisit],
    ])('does not send with %j as the last day', async (value, message) => {
        await renderLoaded();
        await userEvent.type(price(), '100');
        fireEvent.change(lastDay(), { target: { value } });
        await submit();

        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(lastDay()).toBeInvalid();
        expect(callsTo(fetchMock, SEND)).toEqual([]);
    });

    it('sends once, however often the button is clicked', async () => {
        routes[SEND] = 'never';
        await renderLoaded();
        await userEvent.type(price(), '100');
        await submit();
        const sending = await screen.findByRole('button', { name: FORM.sending });
        await userEvent.click(sending);

        expect(sending).toHaveAttribute('aria-disabled', 'true');
        expect(callsTo(fetchMock, SEND)).toHaveLength(1);
    });

    it.each([
        [409, ERRORS.conflict],
        [400, ERRORS.rejected],
        [500, ERRORS.failed],
    ])('explains a %i without showing raw server text, and keeps what was typed', async (status, message) => {
        routes[SEND] = [status, { message: 'raw server text' }];
        await renderLoaded();
        await userEvent.type(price(), '100');
        await userEvent.type(note(), 'Two hours');
        await submit();

        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(screen.queryByText('raw server text')).not.toBeInTheDocument();
        expect(price()).toHaveValue('100');
        expect(note()).toHaveValue('Two hours');
    });

    it('can be sent again after a failure', async () => {
        routes[SEND] = [500, {}];
        await renderLoaded();
        await userEvent.type(price(), '100');
        await submit();
        await screen.findByText(ERRORS.failed);

        routes[SEND] = [201];
        await submit();

        expect(await screen.findByText(FORM.sent.title)).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText(ERRORS.failed)).not.toBeInTheDocument());
        expect(callsTo(fetchMock, SEND)).toHaveLength(2);
    });
});

describe('Quote review: completing a visit', () => {
    const confirmed = { status: 'CONFIRMED', balance: { amount: 160, status: null } } as const;
    const openDialog = () => userEvent.click(screen.getByRole('button', { name: BALANCE.open }));
    const charge = () => userEvent.click(screen.getByRole('button', { name: BALANCE.confirm('$160') }));

    it('asks before charging, naming the amount', async () => {
        await renderLoaded(confirmed);
        await openDialog();

        expect(screen.getByRole('dialog')).toHaveTextContent(BALANCE.dialogBody('Jane', '$160'));
        await userEvent.click(screen.getByRole('button', { name: BALANCE.cancel }));
        expect(callsTo(fetchMock, COMPLETE)).toEqual([]);
    });

    it('completes the visit once confirmed, and stops offering it', async () => {
        routes[COMPLETE] = [204];
        await renderLoaded(confirmed);
        await openDialog();
        await charge();

        expect(await screen.findByText(BALANCE_STATUS.PENDING)).toBeInTheDocument();
        expect(screen.getByText(BOOKING_STATUS.COMPLETED.label)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: BALANCE.open })).not.toBeInTheDocument();
        expect(callsTo(fetchMock, COMPLETE)).toEqual([['POST', undefined]]);
    });

    it('charges once, however often the button is clicked', async () => {
        routes[COMPLETE] = 'never';
        await renderLoaded(confirmed);
        await openDialog();
        await charge();
        await userEvent.click(await screen.findByRole('button', { name: BALANCE.pending }));

        expect(callsTo(fetchMock, COMPLETE)).toHaveLength(1);
    });

    it.each([
        [400, COMPLETE_VISIT_ERRORS.tooEarly],
        [409, COMPLETE_VISIT_ERRORS.conflict],
        [500, COMPLETE_VISIT_ERRORS.failed],
    ])('explains a %i', async (status, message) => {
        routes[COMPLETE] = [status, { message: 'raw server text' }];
        await renderLoaded(confirmed);
        await openDialog();
        await charge();

        expect(await screen.findByText(message)).toBeInTheDocument();
    });

    it('cannot charge without a paid deposit', async () => {
        await renderLoaded({ status: 'CONFIRMED' });

        expect(screen.getByText(BALANCE.noDeposit)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: BALANCE.open })).not.toBeInTheDocument();
    });

    it('says when the card was refused', async () => {
        await renderLoaded({ status: 'COMPLETED', balance: { amount: 160, status: 'FAILED' } });

        expect(screen.getByText(BALANCE_STATUS.FAILED)).toBeInTheDocument();
    });
});
