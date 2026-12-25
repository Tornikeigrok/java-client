import { useQuery } from '@tanstack/react-query';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { BOOKING_REVIEW_STALE_MS } from '../constants/quote-review-constants';

export interface BookingReview extends Booking {
  firstName: string;
  lastName: string;
  email: string;
}

export function useFetchBooking(id: number) {
    return useQuery<BookingReview, ApiError>({
        queryKey: ['/api/admin/display-booking', id],
        queryFn: () => apiRequest(`/api/admin/display-booking/${id}`, 'GET'),
        staleTime: BOOKING_REVIEW_STALE_MS,
    })
}
