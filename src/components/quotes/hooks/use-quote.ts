import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import type { BookingRoom, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { DECLINED_TOAST, PAYMENT_POLL_MS, QUOTE_STALE_MS, QUOTES_ENDPOINT } from '../constants/quotes-constants';
import { isMissing } from '../utils/quotes-utils';

export type QuoteStatus = 'SENT' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
export type QuoteStage = QuoteStatus | 'COMPLETED' | 'CANCELLED';
export type BalanceStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'REFUNDED' | 'FAILED';
export type DeclineReason = 'TOO_EXPENSIVE' | 'TIME_DOES_NOT_WORK' | 'CHANGED_MIND' | 'OTHER';

export interface Quote {
  id: number;
  price: number;
  deposit: number;
  organizerNote: string | null;
  status: QuoteStatus;
  /** ISO timestamp. */
  expiresAt: string;
  /** "YYYY-MM-DD". */
  date: string;
  /** "HH:mm:ss", 24-hour. */
  time: string;
  rooms: BookingRoom[];
  bookingStatus: BookingStatus;
  balanceStatus: BalanceStatus | null;
}

type Decline = { reason?: DeclineReason; note?: string };

type QuotePath = `${number}` | `booking/${number}`;

export function useQuote(path: QuotePath, paid = false) {
  return useQuery<Quote, ApiError>({
    queryKey: [QUOTES_ENDPOINT, path],
    queryFn: () => apiRequest(`${QUOTES_ENDPOINT}/${path}`, 'GET'),
    staleTime: QUOTE_STALE_MS,
    refetchInterval: ({ state }) => (paid && state.data?.status === 'SENT' ? PAYMENT_POLL_MS : false),
    retry: (failures, error) => !isMissing(error) && failures < 3,
  });
}

export function useCheckout(id: number) {
  const queryClient = useQueryClient();
  return useMutation<{ url: string }, ApiError, void>({
    mutationFn: () => apiRequest(`${QUOTES_ENDPOINT}/${id}/checkout`, 'POST'),
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: ({ status }) => {
      if (status === 409) queryClient.invalidateQueries({ queryKey: [QUOTES_ENDPOINT] });
    },
  });
}

export function useDeclineQuote(id: number) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, Decline>({
    mutationFn: ({ reason, note }) => apiRequest(`${QUOTES_ENDPOINT}/${id}/decline`, 'POST', { reason, note }),
    onSuccess: () => {
      const { title, description } = DECLINED_TOAST;
      toast.info(title, { description });
      // One quote can be stored twice: under its own id, and under its booking's.
      queryClient.setQueriesData<Quote>({ queryKey: [QUOTES_ENDPOINT] }, (quote) => (quote?.id === id ? { ...quote, status: 'DECLINED' } : quote));
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: [AVAILABILITY_ENDPOINT] });
    },
    // Answered in another tab, or expired while this one was open: load what it is now.
    onError: ({ status }) => {
      if (status === 409) queryClient.invalidateQueries({ queryKey: [QUOTES_ENDPOINT] });
    },
  });
}
