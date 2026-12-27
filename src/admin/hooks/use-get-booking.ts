import { useQuery } from '@tanstack/react-query';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { BOOKING_REVIEW_ENDPOINT, BOOKING_REVIEW_STALE_MS } from '../constants/quote-review-constants';

export interface Balance {
  amount: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'REFUNDED' | 'FAILED' | null;
}

export interface BookingReview extends Booking {
  firstName: string;
  lastName: string;
  email: string;
  balance: Balance | null;
}

export function useFetchBooking(id: number) {
    return useQuery<BookingReview, ApiError>({
        queryKey: [BOOKING_REVIEW_ENDPOINT, id],
        queryFn: () => apiRequest(`${BOOKING_REVIEW_ENDPOINT}/${id}`, 'GET'),
        staleTime: BOOKING_REVIEW_STALE_MS,
    })
}
