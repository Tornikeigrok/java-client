import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import type { BookingRoom } from '@/components/dashboard/hooks/use-book-visit';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { ANSWER_TOAST, QUOTE_STALE_MS, QUOTES_ENDPOINT } from '../constants/quotes-constants';
import { isMissing } from '../utils/quotes-utils';

export type QuoteStatus = 'SENT' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
export type DeclineReason = 'TOO_EXPENSIVE' | 'TIME_DOES_NOT_WORK' | 'CHANGED_MIND' | 'OTHER';

export interface Quote {
  id: number;
  price: number;
  organizerNote: string | null;
  status: QuoteStatus;
  /** ISO timestamp. */
  expiresAt: string;
  /** "YYYY-MM-DD". */
  date: string;
  /** "HH:mm:ss", 24-hour. */
  time: string;
  rooms: BookingRoom[];
}

type Answer = { status: 'ACCEPTED' } | { status: 'DECLINED'; reason?: DeclineReason; note?: string };

type QuotePath = `${number}` | `booking/${number}`;

export function useQuote(path: QuotePath) {
  return useQuery<Quote, ApiError>({
    queryKey: [QUOTES_ENDPOINT, path],
    queryFn: () => apiRequest(`${QUOTES_ENDPOINT}/${path}`, 'GET'),
    staleTime: QUOTE_STALE_MS,
    retry: (failures, error) => !isMissing(error) && failures < 3,
  });
}

export function useAnswerQuote(id: number) {
  const queryClient = useQueryClient();
  return useMutation<unknown, ApiError, Answer>({
    mutationFn: (answer) =>
      answer.status === 'ACCEPTED'
        ? apiRequest(`${QUOTES_ENDPOINT}/${id}/accept`, 'POST')
        : apiRequest(`${QUOTES_ENDPOINT}/${id}/decline`, 'POST', { reason: answer.reason, note: answer.note }),
    onSuccess: (_, { status }) => {
      const { title, description } = ANSWER_TOAST[status];
      toast[status === 'ACCEPTED' ? 'success' : 'info'](title, { description });
      // One quote can be stored twice: under its own id, and under its booking's.
      queryClient.setQueriesData<Quote>({ queryKey: [QUOTES_ENDPOINT] }, (quote) => (quote?.id === id ? { ...quote, status } : quote));
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      if (status === 'DECLINED') queryClient.invalidateQueries({ queryKey: [AVAILABILITY_ENDPOINT] });
    },
    // Answered in another tab, or expired while this one was open: load what it is now.
    onError: ({ status }) => {
      if (status === 409) queryClient.invalidateQueries({ queryKey: [QUOTES_ENDPOINT] });
    },
  });
}
