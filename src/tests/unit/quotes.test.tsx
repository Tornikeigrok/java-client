import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient } from '@tanstack/react-query';
import { Route, Routes, useLocation } from 'react-router';
import { toast } from 'sonner';
import { ACCEPT_COPY, DECLINE_COPY, DECLINE_REASONS, DECLINED_TOAST, DEPOSIT_PAID_TOAST, QUOTE_BACK, QUOTE_BALANCE, QUOTE_COPY, QUOTE_ERRORS, QUOTE_HEADING, QUOTE_META, QUOTE_RESULT, QUOTES_ENDPOINT } from '@/components/quotes/constants/quotes-constants';
import type { Quote, QuoteStage, QuoteStatus } from '@/components/quotes/hooks/use-quote';
import { Quotes } from '@/components/quotes/quotes';
import { DASHBOARD_CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { Toaster } from '@/ui/toaster';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { renderWithProviders } from '../utils/render';

// The ids differ on purpose: mixing them up is the bug these tests are here for.
const QUOTE_ID = 5;
const BOOKING_ID = 7;
const BY_QUOTE = `${QUOTES_ENDPOINT}/${QUOTE_ID}`;
const BY_BOOKING = `${QUOTES_ENDPOINT}/booking/${BOOKING_ID}`;
const CHECKOUT = `${BY_QUOTE}/checkout`;
const PAGE = 'http://localhost:3000/dashboard';
const STRIPE = 'https://checkout.stripe.test/pay';
const DECLINE = `${BY_QUOTE}/decline`;

const quote = (changes: Partial<Quote> = {}): Quote => ({
    id: QUOTE_ID,
    price: 350,
    deposit: 70,
    organizerNote: null,
    status: 'SENT',
    expiresAt: '2099-01-10T23:59:00Z',
    date: '2099-01-19',
    time: '14:00:00',
    rooms: [{ name: 'Pantry', imageUrls: [] }],
    bookingStatus: 'REQUESTED',
    balanceStatus: null,
    ...changes,
});

let routes: Record<string, Reply>;
let fetchMock: ReturnType<typeof stubFetch>;

const CurrentUrl = () => {
    const { pathname, search } = useLocation();
    return <span data-testid='url'>{pathname + search}</span>;
};

const renderAt = (route: string, client?: QueryClient) =>
    renderWithProviders(
        <>
            <Toaster />
            <CurrentUrl />
            <Routes>
                <Route path='/dashboard/quotes/:quoteId' element={<Quotes />} />
                <Route path='/dashboard/quotes/booking/:bookingId' element={<Quotes />} />
            </Routes>
        </>,
        { route, client },
    );
const renderByBooking = () => renderAt(`/dashboard/quotes/booking/${BOOKING_ID}`);
const heading = (status: QuoteStage) => screen.findByRole('heading', { level: 1, name: `${QUOTE_HEADING[status].title} ${QUOTE_HEADING[status].accent}` });

const accept = async () => {
    await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.accept }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: ACCEPT_COPY.confirm }));
};

beforeEach(() => {
    routes = {};
    fetchMock = stubFetch(routes);
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal('location', new URL(PAGE));
});

afterEach(() => vi.unstubAllGlobals());

describe('Quotes: finding the quote', () => {
    it('asks by booking id when opened from a visit', async () => {
        routes[BY_BOOKING] = [200, quote()];
        renderByBooking();

        expect(await heading('SENT')).toBeInTheDocument();
        expect(callsTo(fetchMock, BY_BOOKING)).toEqual([['GET', undefined]]);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    // Regression: links in emails already sent carry the quote's id.
    it('still asks by quote id when opened from the email', async () => {
        routes[BY_QUOTE] = [200, quote()];
        renderAt(`/dashboard/quotes/${QUOTE_ID}`);

        expect(await heading('SENT')).toBeInTheDocument();
        expect(callsTo(fetchMock, BY_QUOTE)).toEqual([['GET', undefined]]);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it.each(['ACCEPTED', 'DECLINED', 'EXPIRED'] as const)('shows how a %s quote ended, with nothing left to answer', async (status) => {
        routes[BY_BOOKING] = [200, quote({ status })];
        renderByBooking();

        expect(await heading(status)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: QUOTE_COPY.accept })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: QUOTE_COPY.decline })).not.toBeInTheDocument();
    });

    it.each(['PENDING', 'PAID', 'FAILED'] as const)('shows a completed visit whose balance is %s', async (balanceStatus) => {
        routes[BY_BOOKING] = [200, quote({ status: 'ACCEPTED', bookingStatus: 'COMPLETED', balanceStatus })];
        renderByBooking();

        expect(await heading('COMPLETED')).toBeInTheDocument();
        expect(screen.getByText(QUOTE_BALANCE[balanceStatus]!.label).nextElementSibling).toHaveTextContent('$280');
        expect(screen.getByText(QUOTE_BALANCE[balanceStatus]!.note)).toBeInTheDocument();
        expect(screen.queryByText(QUOTE_HEADING.ACCEPTED.title)).not.toBeInTheDocument();
    });

    it('no longer says a cancelled visit is booked', async () => {
        routes[BY_BOOKING] = [200, quote({ status: 'ACCEPTED', bookingStatus: 'CANCELLED' })];
        renderByBooking();

        expect(await heading('CANCELLED')).toBeInTheDocument();
        expect(screen.queryByText(QUOTE_HEADING.ACCEPTED.title)).not.toBeInTheDocument();
        expect(screen.queryByText(QUOTE_COPY.depositPaid)).not.toBeInTheDocument();
        expect(screen.getByText('$350')).toHaveClass('line-through');
        expect(screen.getByRole('region', { name: QUOTE_COPY.visit }).querySelector('time')).toHaveClass('line-through');
        expect(screen.getByRole('link', { name: QUOTE_RESULT.CANCELLED.link.label })).toHaveAttribute('href', '/dashboard#calendar');
    });

    it('explains a booking that has no quote yet, without asking again', async () => {
        routes[BY_BOOKING] = [404, {}];
        renderByBooking();

        expect(await screen.findByText(QUOTE_ERRORS.notFound.title)).toBeInTheDocument();
        expect(callsTo(fetchMock, BY_BOOKING)).toHaveLength(1);
    });
});

describe('Quotes: accepting from a visit', () => {
    it('sends nothing until it is confirmed', async () => {
        routes[BY_BOOKING] = [200, quote()];
        renderByBooking();
        await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.accept }));

        expect(screen.getByRole('dialog', { name: ACCEPT_COPY.title })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: ACCEPT_COPY.cancel }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(callsTo(fetchMock, CHECKOUT)).toEqual([]);
    });

    it("pays by the quote's own id, on Stripe", async () => {
        routes[BY_BOOKING] = [200, quote()];
        routes[CHECKOUT] = [200, { url: STRIPE }];
        renderByBooking();
        await accept();

        await waitFor(() => expect(window.location.href).toBe(STRIPE));
        expect(callsTo(fetchMock, CHECKOUT)).toEqual([['POST', undefined]]);
    });

    it('does not say the visit is booked before the deposit is paid', async () => {
        routes[BY_BOOKING] = [200, quote()];
        routes[CHECKOUT] = [200, { url: STRIPE }];
        renderByBooking();
        await accept();
        await waitFor(() => expect(window.location.href).toBe(STRIPE));

        expect(screen.queryByText(QUOTE_HEADING.ACCEPTED.title)).not.toBeInTheDocument();
        expect(screen.queryByText(QUOTE_COPY.depositPaid)).not.toBeInTheDocument();
    });

    it('loads the quote again when it was already answered somewhere else', async () => {
        routes[BY_BOOKING] = [200, quote()];
        routes[CHECKOUT] = [409, {}];
        renderByBooking();
        await screen.findByRole('button', { name: QUOTE_COPY.accept });
        routes[BY_BOOKING] = [200, quote({ status: 'DECLINED' })];
        await accept();

        expect(await heading('DECLINED')).toBeInTheDocument();
        expect(callsTo(fetchMock, BY_BOOKING)).toHaveLength(2);
        expect(window.location.href).toBe(PAGE);
    });
});

describe('Quotes: back from Stripe', () => {
    const PAID = `/dashboard/quotes/${QUOTE_ID}?payment=success`;
    const accepted = () => screen.findByRole('heading', { level: 1, name: `${QUOTE_HEADING.ACCEPTED.title} ${QUOTE_HEADING.ACCEPTED.accent}` }, { timeout: 4000 });

    it('waits for the payment without offering to pay or decline again', async () => {
        routes[BY_QUOTE] = [200, quote()];
        renderAt(PAID);

        expect(await screen.findByText(QUOTE_COPY.confirmingPayment)).toHaveAttribute('role', 'status');
        expect(screen.queryByRole('button', { name: QUOTE_COPY.accept })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: QUOTE_COPY.decline })).not.toBeInTheDocument();
    });

    it('shows the visit is booked once the payment arrives, and moves focus there', async () => {
        routes[BY_QUOTE] = [200, quote()];
        renderAt(PAID);
        await screen.findByText(QUOTE_COPY.confirmingPayment);
        routes[BY_QUOTE] = [200, quote({ status: 'ACCEPTED' })];

        const result = await accepted();
        await waitFor(() => expect(result).toHaveFocus());
        expect(screen.queryByText(QUOTE_COPY.confirmingPayment)).not.toBeInTheDocument();
        expect(screen.getByText(QUOTE_COPY.depositPaid)).toBeInTheDocument();
    }, 10_000);

    it('thanks them only once the payment arrives, then cleans the address', async () => {
        const success = vi.spyOn(toast, 'success');
        routes[BY_QUOTE] = [200, quote()];
        renderAt(PAID);
        await screen.findByText(QUOTE_COPY.confirmingPayment);

        expect(success).not.toHaveBeenCalled();
        expect(screen.getByTestId('url')).toHaveTextContent(PAID);

        routes[BY_QUOTE] = [200, quote({ status: 'ACCEPTED' })];
        await accepted();

        expect(await screen.findAllByText(DEPOSIT_PAID_TOAST.title)).toHaveLength(1);
        expect(screen.getByText(DEPOSIT_PAID_TOAST.description)).toBeInTheDocument();
        await waitFor(() => expect(screen.getByTestId('url').textContent).toBe(`/dashboard/quotes/${QUOTE_ID}`));
        expect(success).toHaveBeenCalledTimes(1);
        success.mockRestore();
    }, 10_000);

    it('thanks them when the payment arrived before they did', async () => {
        routes[BY_QUOTE] = [200, quote({ status: 'ACCEPTED' })];
        renderAt(PAID);

        expect(await screen.findByText(DEPOSIT_PAID_TOAST.title)).toBeInTheDocument();
        await waitFor(() => expect(screen.getByTestId('url').textContent).toBe(`/dashboard/quotes/${QUOTE_ID}`));
    });

    it.each<[string, QuoteStatus, string]>([
        ['a paid quote is opened later', 'ACCEPTED', `/dashboard/quotes/${QUOTE_ID}`],
        ['the quote expired before the payment', 'EXPIRED', PAID],
        ['the quote was declined', 'DECLINED', PAID],
    ])('does not thank them when %s', async (_, status, route) => {
        const success = vi.spyOn(toast, 'success');
        routes[BY_QUOTE] = [200, quote({ status })];
        renderAt(route);
        await heading(status);

        expect(success).not.toHaveBeenCalled();
        success.mockRestore();
    });

    it('offers to pay again when they came back without paying', async () => {
        routes[BY_QUOTE] = [200, quote()];
        renderAt(`/dashboard/quotes/${QUOTE_ID}`);

        expect(await screen.findByRole('button', { name: QUOTE_COPY.accept })).toBeInTheDocument();
        expect(screen.queryByText(QUOTE_COPY.confirmingPayment)).not.toBeInTheDocument();
    });
});

describe('Quotes: declining', () => {
    const pick = (value: string) => userEvent.click(screen.getByRole('radio', { name: DECLINE_REASONS.find((reason) => reason.value === value)!.label }));
    const noteBox = () => screen.getByRole('textbox', { name: DECLINE_COPY.otherLabel });
    const confirm = () => userEvent.click(screen.getByRole('button', { name: DECLINE_COPY.confirm }));

    beforeEach(async () => {
        routes[BY_BOOKING] = [200, quote()];
        routes[DECLINE] = [204];
        renderByBooking();
        await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.decline }));
    });

    // Regression: the note was once asked for but never sent.
    it('sends what they wrote under "Something else", trimmed', async () => {
        await pick('OTHER');
        await userEvent.type(noteBox(), '  We are moving away ');
        await confirm();

        expect(await heading('DECLINED')).toBeInTheDocument();
        expect(callsTo(fetchMock, DECLINE)).toEqual([['POST', { reason: 'OTHER', note: 'We are moving away' }]]);
        expect(await screen.findByText(DECLINED_TOAST.title)).toBeInTheDocument();
    });

    it.each(['', '     ', 'abcd'])('does not send "Something else" explained as %j', async (note) => {
        await pick('OTHER');
        if (note) await userEvent.type(noteBox(), note);
        await confirm();

        expect(await screen.findByText('Please provide a reason')).toBeInTheDocument();
        expect(noteBox()).toBeInvalid();
        expect(callsTo(fetchMock, DECLINE)).toEqual([]);
    });

    it('leaves out a note written before picking another reason', async () => {
        await pick('OTHER');
        await userEvent.type(noteBox(), 'We are moving away');
        await pick('CHANGED_MIND');
        await confirm();

        expect(await heading('DECLINED')).toBeInTheDocument();
        expect(callsTo(fetchMock, DECLINE)).toEqual([['POST', { reason: 'CHANGED_MIND' }]]);
    });

    it('does not insist on a reason', async () => {
        await confirm();

        expect(await heading('DECLINED')).toBeInTheDocument();
        expect(callsTo(fetchMock, DECLINE)).toEqual([['POST', {}]]);
    });
});

describe('Quotes: rooms', () => {
    const PHOTO = 'https://photos.test/pantry-1';
    const renderRoom = async (status: QuoteStatus) => {
        routes[BY_BOOKING] = [200, quote({ status, rooms: [{ name: 'Pantry', imageUrls: [PHOTO] }] })];
        renderByBooking();
        await heading(status);
        return screen.getByRole('region', { name: QUOTE_COPY.rooms });
    };

    it('opens to the photos while the quote is waiting for an answer', async () => {
        const rooms = await renderRoom('SENT');

        expect(rooms.querySelector('details')).toBeInTheDocument();
        expect(rooms.querySelector('img')).toHaveAttribute('src', PHOTO);
        expect(rooms.querySelector('img')).toHaveAttribute('loading', 'lazy');
    });

    it.each(['ACCEPTED', 'DECLINED', 'EXPIRED'] as const)('still lists the rooms of a %s quote, without the photos', async (status) => {
        const rooms = await renderRoom(status);

        expect(within(rooms).getByRole('heading', { level: 3, name: 'Pantry' })).toBeInTheDocument();
        expect(within(rooms).getByText('1 photo')).toBeInTheDocument();
        expect(rooms.querySelector('details, img')).not.toBeInTheDocument();
    });
});

describe('Quotes: page', () => {
    const renderQuote = async (changes: Partial<Quote> = {}) => {
        routes[BY_BOOKING] = [200, quote(changes)];
        renderByBooking();
        await heading(changes.status ?? 'SENT');
    };

    it('has its own title and stays out of search results', async () => {
        await renderQuote();

        expect(document.title).toBe(QUOTE_META.title);
        expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });

    it('shows a short message while loading', () => {
        routes[BY_BOOKING] = 'never';
        renderByBooking();
        expect(screen.getByRole('status')).toHaveTextContent(QUOTE_COPY.loading);
    });

    it.each([
        ['/dashboard/quotes/abc', `${QUOTES_ENDPOINT}/NaN`],
        ['/dashboard/quotes/booking/abc', `${QUOTES_ENDPOINT}/booking/NaN`],
    ])('takes %s for a quote that is not there', async (route, endpoint) => {
        routes[endpoint] = [400, {}];
        renderAt(route);
        expect(await screen.findByText(QUOTE_ERRORS.notFound.title)).toBeInTheDocument();
    });

    it('does not pass a failure off as a missing quote, and recovers on another try', async () => {
        routes[BY_BOOKING] = [500, {}];
        // The hook retries failures by itself; this only takes the wait out.
        renderAt(`/dashboard/quotes/booking/${BOOKING_ID}`, new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } }));

        expect(await screen.findByText(QUOTE_ERRORS.failed.title)).toBeInTheDocument();
        expect(screen.queryByText(QUOTE_ERRORS.notFound.title)).not.toBeInTheDocument();

        routes[BY_BOOKING] = [200, quote()];
        await userEvent.click(screen.getByRole('button', { name: QUOTE_ERRORS.failed.retry }));

        expect(await heading('SENT')).toBeInTheDocument();
    });

    it('shows the price, the visit and the way back', async () => {
        await renderQuote({ price: 249.5, date: '2027-01-19' });
        const visit = screen.getByRole('region', { name: QUOTE_COPY.visit }).querySelector('time');

        expect(within(screen.getByRole('region', { name: QUOTE_COPY.price })).getByText('$249.50')).toBeInTheDocument();
        expect(visit).toHaveTextContent('Tuesday, January 19 2:00 pm');
        expect(visit).toHaveAttribute('datetime', '2027-01-19T14:00:00');
        expect(screen.getByRole('link', { name: QUOTE_BACK.label })).toHaveAttribute('href', '/dashboard/visits');
        expect(screen.getByRole('link', { name: QUOTE_COPY.contactUs })).toHaveAttribute('href', DASHBOARD_CONTACT_ROUTE);
    });

    it.each([
        ['SENT', QUOTE_COPY.deposit],
        ['ACCEPTED', QUOTE_COPY.depositPaid],
    ] as const)('splits the total of a %s quote into the deposit and the rest', async (status, label) => {
        await renderQuote({ status, price: 249.5, deposit: 49.9 });
        const panel = within(screen.getByRole('region', { name: QUOTE_COPY.price }));

        expect(panel.getByText(label).nextElementSibling).toHaveTextContent('$49.90');
        expect(panel.getByText(QUOTE_COPY.remaining).nextElementSibling).toHaveTextContent('$199.60');
    });

    it.each(['DECLINED', 'EXPIRED'] as const)('asks for no deposit on a %s quote', async (status) => {
        await renderQuote({ status });

        expect(screen.queryByText(QUOTE_COPY.deposit)).not.toBeInTheDocument();
        expect(screen.queryByText(QUOTE_COPY.depositPaid)).not.toBeInTheDocument();
        expect(screen.queryByText(QUOTE_COPY.remaining)).not.toBeInTheDocument();
    });

    it('says how long is left to accept', async () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
        try {
            await renderQuote({ expiresAt: new Date(2026, 11, 30, 23, 59).toISOString() });

            expect(screen.getByText('Wednesday, December 30')).toBeInTheDocument();
            expect(screen.getByText('7 days left')).toBeInTheDocument();
        } finally {
            vi.useRealTimers();
        }
    });

    it('shows our note when there is one', async () => {
        await renderQuote({ organizerNote: ' The pantry needs some time. ' });
        expect(within(screen.getByRole('region', { name: QUOTE_COPY.note })).getByText('The pantry needs some time.')).toBeInTheDocument();
    });

    it.each([null, '', '  '])('leaves the note out when it is %j', async (organizerNote) => {
        await renderQuote({ organizerNote });
        expect(screen.queryByRole('region', { name: QUOTE_COPY.note })).not.toBeInTheDocument();
    });

    it.each([
        ['SENT', false, false],
        ['ACCEPTED', false, false],
        ['DECLINED', true, true],
        ['EXPIRED', true, false],
    ] as const)('crosses out what a %s quote no longer offers', async (status, priceGone, visitGone) => {
        await renderQuote({ status });

        expect(screen.getByText('$350').classList.contains('line-through')).toBe(priceGone);
        expect(screen.getByRole('region', { name: QUOTE_COPY.visit }).querySelector('time')!.classList.contains('line-through')).toBe(visitGone);
    });

    it.each([
        ['ACCEPTED', '/dashboard/visits'],
        ['DECLINED', '/dashboard#calendar'],
        ['EXPIRED', '/dashboard'],
    ] as const)('says where to go after a %s quote', async (status, href) => {
        await renderQuote({ status });
        const { label, link } = QUOTE_RESULT[status];

        expect(within(screen.getByRole('region', { name: QUOTE_COPY.price })).getByText(label)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('href', href);
    });
});

describe('Quotes: the answer windows', () => {
    it('repeats what they are agreeing to', async () => {
        routes[BY_BOOKING] = [200, quote({ price: 249.5, deposit: 49.9, date: '2027-01-19' })];
        renderByBooking();
        await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.accept }));
        const dialog = screen.getByRole('dialog', { name: ACCEPT_COPY.title });

        expect(dialog).toHaveAccessibleDescription(ACCEPT_COPY.body);
        expect(within(dialog).getByText(ACCEPT_COPY.price).nextElementSibling).toHaveTextContent('$249.50');
        expect(within(dialog).getByText(ACCEPT_COPY.deposit).nextElementSibling).toHaveTextContent('$49.90');
        expect(within(dialog).getByText(ACCEPT_COPY.remaining).nextElementSibling).toHaveTextContent('$199.60');
        expect(dialog.querySelector('time')).toHaveTextContent('Tuesday, January 19');
        expect(within(dialog).getByText('2:00 pm')).toBeInTheDocument();
    });

    // The button that had focus is gone by then.
    it('moves focus to the heading that says what happened', async () => {
        routes[BY_BOOKING] = [200, quote()];
        routes[DECLINE] = [204];
        renderByBooking();
        await userEvent.click(await screen.findByRole('button', { name: QUOTE_COPY.decline }));
        await userEvent.click(screen.getByRole('button', { name: DECLINE_COPY.confirm }));

        const result = await heading('DECLINED');
        await waitFor(() => expect(result).toHaveFocus());
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
});

describe('Quotes: answering, either way', () => {
    const ANSWERS = [
        ['accept', { endpoint: CHECKOUT, open: QUOTE_COPY.accept, copy: { ...ACCEPT_COPY, pending: ACCEPT_COPY.accepting, close: ACCEPT_COPY.cancel }, reply: [200, { url: STRIPE }], finished: () => waitFor(() => expect(window.location.href).toBe(STRIPE)) }],
        ['decline', { endpoint: DECLINE, open: QUOTE_COPY.decline, copy: { ...DECLINE_COPY, pending: DECLINE_COPY.declining, close: DECLINE_COPY.keep }, reply: [204], finished: () => heading('DECLINED') }],
    ] satisfies [string, { endpoint: string; open: string; copy: { title: string; confirm: string; pending: string; close: string }; reply: Reply; finished: () => Promise<unknown> }][];

    const openWindow = async (name: string) => {
        routes[BY_BOOKING] = [200, quote()];
        renderByBooking();
        await userEvent.click(await screen.findByRole('button', { name }));
        return screen.getByRole('dialog');
    };
    const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

    // Regression: the window could be closed mid-request, and the other answer sent as well.
    it.each(ANSWERS)('keeps the %s window open while sending, and sends once', async (_, { endpoint, open, copy }) => {
        routes[endpoint] = 'never';
        await openWindow(open);
        await click(copy.confirm);
        const pending = await screen.findByRole('button', { name: copy.pending });

        await userEvent.click(pending);
        await userEvent.keyboard('{Escape}');
        await click(copy.close);
        await click('Close');

        expect(screen.getByRole('dialog', { name: copy.title })).toBeInTheDocument();
        expect(pending).toHaveAttribute('aria-disabled', 'true');
        expect(callsTo(fetchMock, endpoint)).toHaveLength(1);
    });

    it.each(ANSWERS)('explains a failed %s in its window, and can be tried again', async (_, { endpoint, open, copy, reply, finished }) => {
        routes[endpoint] = [500, { message: 'raw server text' }];
        const dialog = await openWindow(open);
        await click(copy.confirm);

        expect(await within(dialog).findByText(QUOTE_ERRORS.answer)).toBeInTheDocument();
        expect(screen.queryByText('raw server text')).not.toBeInTheDocument();
        expect(screen.queryByText(DECLINED_TOAST.title)).not.toBeInTheDocument();
        expect(window.location.href).toBe(PAGE);

        routes[endpoint] = reply;
        await click(copy.confirm);

        await finished();
        expect(callsTo(fetchMock, endpoint)).toHaveLength(2);
    });

    it.each(ANSWERS)('closes the %s window with Escape, sending nothing', async (_, { endpoint, open }) => {
        await openWindow(open);
        await userEvent.keyboard('{Escape}');

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(callsTo(fetchMock, endpoint)).toEqual([]);
    });

    it('offers to talk about the price only when that is the reason', async () => {
        const dialog = within(await openWindow(QUOTE_COPY.decline));
        const [expensive, time] = DECLINE_REASONS;
        expect(dialog.queryByRole('link', { name: DECLINE_COPY.tooExpensiveLink })).not.toBeInTheDocument();

        await userEvent.click(dialog.getByRole('radio', { name: expensive.label }));
        expect(dialog.getByRole('link', { name: DECLINE_COPY.tooExpensiveLink })).toHaveAttribute('href', DASHBOARD_CONTACT_ROUTE);

        await userEvent.click(dialog.getByRole('radio', { name: time.label }));
        expect(dialog.queryByRole('link', { name: DECLINE_COPY.tooExpensiveLink })).not.toBeInTheDocument();
    });

    it('keeps what they wrote while they look at the other reasons', async () => {
        const dialog = within(await openWindow(QUOTE_COPY.decline));
        const other = DECLINE_REASONS.find(({ value }) => value === 'OTHER')!;
        await userEvent.click(dialog.getByRole('radio', { name: other.label }));
        await userEvent.type(dialog.getByRole('textbox'), 'We are moving away');

        await userEvent.click(dialog.getByRole('radio', { name: DECLINE_REASONS[0].label }));
        expect(dialog.queryByRole('textbox')).not.toBeInTheDocument();

        await userEvent.click(dialog.getByRole('radio', { name: other.label }));
        expect(dialog.getByRole('textbox', { name: DECLINE_COPY.otherLabel })).toHaveValue('We are moving away');
    });
});
