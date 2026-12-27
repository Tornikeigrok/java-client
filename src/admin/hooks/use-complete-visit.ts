import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { BOOKING_REVIEW_ENDPOINT } from '../constants/quote-review-constants';
import type { BookingReview } from './use-get-booking';

export function useCompleteVisit(bookingId: number) {
  const queryClient = useQueryClient();
  const queryKey = [BOOKING_REVIEW_ENDPOINT, bookingId];
  return useMutation<unknown, ApiError, void>({
    mutationFn: () => apiRequest(`/api/admin/complete-visit/${bookingId}`, 'POST'),
    onSuccess: () => {
      queryClient.setQueryData<BookingReview>(queryKey, (booking) =>
        booking && { ...booking, status: 'COMPLETED', balance: booking.balance && { ...booking.balance, status: 'PENDING' } },
      );
    },
  });
}
