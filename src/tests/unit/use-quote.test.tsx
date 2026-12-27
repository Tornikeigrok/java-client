import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { DECLINED_TOAST, PAYMENT_POLL_MS, QUOTES_ENDPOINT } from '@/components/quotes/constants/quotes-constants';
import { useCheckout, useDeclineQuote, useQuote, type Quote } from '@/components/quotes/hooks/use-quote';
import { Toaster } from '@/ui/toaster';
import { callsTo, stubFetch, type Reply } from '../utils/fetch';
import { createTestClient, createWrapper } from '../utils/render';

const BY_QUOTE = [QUOTES_ENDPOINT, '5'];
const BY_BOOKING = [QUOTES_ENDPOINT, 'booking/7'];
const OTHER = [QUOTES_ENDPOINT, '7'];
const BOOKINGS = ['/api/bookings'];
const OPEN_TIMES = [AVAILABILITY_ENDPOINT];

const quote = (id: number): Quote => ({
    id,
    price: 350,
    deposit: 70,
    organizerNote: null,
    status: 'SENT',
    expiresAt: '2099-01-10T23:59:00Z',
    date: '2099-01-19',
    time: '14:00:00',
    rooms: [], bookingStatus: 'REQUESTED', balanceStatus: null,
});

afterEach(() => vi.unstubAllGlobals());

describe('useQuote', () => {
    // The hook decides about retries itself, so only the wait between them is taken out.
    const fetchQuote = (reply: Reply) => {
        const fetchMock = stubFetch({ '/api/quotes/5': reply });
        const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
        const { result } = renderHook(() => useQuote('5'), { wrapper: createWrapper({ client }).wrapper });
        return { fetchMock, result };
    };

    it.each([404, 400])('takes a %i as the answer', async (status) => {
        const { fetchMock, result } = fetchQuote([status, {}]);

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(callsTo(fetchMock, '/api/quotes/5')).toHaveLength(1);
    });

    it('tries a few more times when the server fails', async () => {
        const { fetchMock, result } = fetchQuote([500, {}]);

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(callsTo(fetchMock, '/api/quotes/5')).toHaveLength(4);
    });
});

describe('useQuote: after paying', () => {
    const watchQuote = (paid: boolean) => {
        const routes: Record<string, Reply> = { '/api/quotes/5': [200, quote(5)] };
        const fetchMock = stubFetch(routes);
        const { result } = renderHook(() => useQuote('5', paid), { wrapper: createWrapper().wrapper });
        return { routes, result, calls: () => callsTo(fetchMock, '/api/quotes/5').length };
    };
    const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('keeps asking until the payment is confirmed, then stops', async () => {
        const { routes, result, calls } = watchQuote(true);
        await wait(50);
        expect(result.current.data?.status).toBe('SENT');

        await wait(PAYMENT_POLL_MS + 50);
        expect(calls()).toBe(2);

        routes['/api/quotes/5'] = [200, { ...quote(5), status: 'ACCEPTED' }];
        await wait(PAYMENT_POLL_MS + 50);
        expect(result.current.data?.status).toBe('ACCEPTED');
        expect(calls()).toBe(3);

        await wait(PAYMENT_POLL_MS * 3);
        expect(calls()).toBe(3);
    });

    it('asks only once when nothing was paid', async () => {
        const { calls } = watchQuote(false);
        await wait(PAYMENT_POLL_MS * 3);

        expect(calls()).toBe(1);
    });
});

const seededClient = () => {
    const client = createTestClient();
    client.setQueryData(BY_QUOTE, quote(5));
    client.setQueryData(BY_BOOKING, quote(5));
    client.setQueryData(OTHER, quote(7));
    client.setQueryData(BOOKINGS, []);
    client.setQueryData(OPEN_TIMES, []);
    return {
        client,
        statusOf: (key: string[]) => client.getQueryData<Quote>(key)?.status,
        isStale: (key: string[]) => client.getQueryState(key)?.isInvalidated,
    };
};

describe('useCheckout', () => {
    const PAGE = 'http://localhost:3000/dashboard/quotes/5';
    const checkout = async (reply: Reply) => {
        stubFetch({ '/api/quotes/5/checkout': reply });
        vi.stubGlobal('location', new URL(PAGE));
        const { client, ...cache } = seededClient();
        const { result } = renderHook(() => useCheckout(5), { wrapper: createWrapper({ client }).wrapper });

        act(() => result.current.mutate());
        await waitFor(() => expect(result.current.isIdle || result.current.isPending).toBe(false));
        return cache;
    };

    it('sends the customer to Stripe, and leaves the quote unanswered until it is paid', async () => {
        const { statusOf } = await checkout([200, { url: 'https://checkout.stripe.test/pay' }]);

        expect(window.location.href).toBe('https://checkout.stripe.test/pay');
        expect(statusOf(BY_QUOTE)).toBe('SENT');
        expect(statusOf(BY_BOOKING)).toBe('SENT');
    });

    it.each([
        [409, true],
        [500, false],
    ])('after a %i, stays on the page and checks what the quote is now: %s', async (code, checks) => {
        const { isStale } = await checkout([code, {}]);

        expect(window.location.href).toBe(PAGE);
        expect(isStale(BY_QUOTE)).toBe(checks);
        expect(isStale(BY_BOOKING)).toBe(checks);
    });
});

describe('useDeclineQuote', () => {
    const decline = async (reply: Reply) => {
        stubFetch({ '/api/quotes/5/decline': reply });
        const { client, ...cache } = seededClient();
        render(<Toaster />);
        const { result } = renderHook(() => useDeclineQuote(5), { wrapper: createWrapper({ client }).wrapper });

        act(() => result.current.mutate({}));
        await waitFor(() => expect(result.current.isIdle || result.current.isPending).toBe(false));
        return cache;
    };

    // Regression: the quote opened from a visit is stored under its booking's id, and was left unanswered there.
    it('marks the quote declined wherever it is stored, and no other', async () => {
        const { statusOf } = await decline([204]);

        expect(statusOf(BY_QUOTE)).toBe('DECLINED');
        expect(statusOf(BY_BOOKING)).toBe('DECLINED');
        expect(statusOf(OTHER)).toBe('SENT');
    });

    it('loads the visits and the open times again', async () => {
        const { isStale } = await decline([204]);

        expect(isStale(BOOKINGS)).toBe(true);
        expect(isStale(OPEN_TIMES)).toBe(true);
    });

    it('says it was declined, once', async () => {
        await decline([204]);
        const title = await screen.findByText(DECLINED_TOAST.title);

        expect(screen.getAllByText(DECLINED_TOAST.description)).toHaveLength(1);
        expect(title.closest('[data-sonner-toast]')).toHaveAttribute('data-type', 'info');
    });

    it.each([
        [409, true],
        [500, false],
    ])('after a %i, checks what the quote is now: %s', async (code, checks) => {
        const { statusOf, isStale } = await decline([code, {}]);

        expect(isStale(BY_QUOTE)).toBe(checks);
        expect(isStale(BY_BOOKING)).toBe(checks);
        expect(statusOf(BY_BOOKING)).toBe('SENT');
        expect(isStale(BOOKINGS)).toBe(false);
        expect(screen.queryByText(DECLINED_TOAST.title)).not.toBeInTheDocument();
    });
});
