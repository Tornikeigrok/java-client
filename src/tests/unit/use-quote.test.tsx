import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { ANSWER_TOAST, QUOTES_ENDPOINT } from '@/components/quotes/constants/quotes-constants';
import { useAnswerQuote, useQuote, type Quote } from '@/components/quotes/hooks/use-quote';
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
    organizerNote: null,
    status: 'SENT',
    expiresAt: '2099-01-10T23:59:00Z',
    date: '2099-01-19',
    time: '14:00:00',
    rooms: [],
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

describe('useAnswerQuote', () => {
    const answer = async (reply: Reply, status: 'ACCEPTED' | 'DECLINED') => {
        stubFetch({ '/api/quotes/5/accept': reply, '/api/quotes/5/decline': reply });
        const client = createTestClient();
        client.setQueryData(BY_QUOTE, quote(5));
        client.setQueryData(BY_BOOKING, quote(5));
        client.setQueryData(OTHER, quote(7));
        client.setQueryData(BOOKINGS, []);
        client.setQueryData(OPEN_TIMES, []);
        render(<Toaster />);
        const { result } = renderHook(() => useAnswerQuote(5), { wrapper: createWrapper({ client }).wrapper });

        act(() => result.current.mutate({ status }));
        await waitFor(() => expect(result.current.isIdle || result.current.isPending).toBe(false));

        return {
            statusOf: (key: string[]) => client.getQueryData<Quote>(key)?.status,
            isStale: (key: string[]) => client.getQueryState(key)?.isInvalidated,
        };
    };

    // Regression: the quote opened from a visit is stored under its booking's id, and was left unanswered there.
    it.each(['ACCEPTED', 'DECLINED'] as const)('marks the quote %s wherever it is stored, and no other', async (status) => {
        const { statusOf } = await answer([204], status);

        expect(statusOf(BY_QUOTE)).toBe(status);
        expect(statusOf(BY_BOOKING)).toBe(status);
        expect(statusOf(OTHER)).toBe('SENT');
    });

    it.each([
        ['ACCEPTED', false],
        ['DECLINED', true],
    ] as const)('loads the visits again once %s, and the open times: %s', async (status, times) => {
        const { isStale } = await answer([204], status);

        expect(isStale(BOOKINGS)).toBe(true);
        expect(isStale(OPEN_TIMES)).toBe(times);
    });

    it.each([
        ['ACCEPTED', 'success'],
        ['DECLINED', 'info'],
    ] as const)('says it was %s, once', async (status, type) => {
        await answer([204], status);
        const title = await screen.findByText(ANSWER_TOAST[status].title);

        expect(screen.getAllByText(ANSWER_TOAST[status].description)).toHaveLength(1);
        expect(title.closest('[data-sonner-toast]')).toHaveAttribute('data-type', type);
    });

    it.each([
        [409, true],
        [500, false],
    ])('after a %i, checks what the quote is now: %s', async (code, checks) => {
        const { statusOf, isStale } = await answer([code, {}], 'ACCEPTED');

        expect(isStale(BY_QUOTE)).toBe(checks);
        expect(isStale(BY_BOOKING)).toBe(checks);
        expect(statusOf(BY_BOOKING)).toBe('SENT');
        expect(isStale(BOOKINGS)).toBe(false);
        expect(screen.queryByText(ANSWER_TOAST.ACCEPTED.title)).not.toBeInTheDocument();
    });
});
