import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AVAILABILITY_ENDPOINT } from '@/components/dashboard/constants/dashboard-calendar-constants';
import { QUOTES_ENDPOINT } from '@/components/quotes/constants/quotes-constants';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { BOOKINGS_ENDPOINT, CANCELLED_TOAST, RESCHEDULED_TOAST } from '../constants/visits-constants';
import { cancellationResult, visitTime } from '../utils/visits-utils';

interface RescheduleBody {
  id: number;
  newDate: string;
  newTime: string;
}

export interface Cancellation {
  fee: number;
  refund: number;
}

function useRefreshVisits() {
  const queryClient = useQueryClient();
  return () => {
    for (const endpoint of [BOOKINGS_ENDPOINT, AVAILABILITY_ENDPOINT, QUOTES_ENDPOINT]) {
      queryClient.invalidateQueries({ queryKey: [endpoint] });
    }
  };
}

export function useRescheduleBooking() {
  const refresh = useRefreshVisits();
  return useMutation<unknown, ApiError, RescheduleBody>({
    mutationFn: (body) => apiRequest(`${BOOKINGS_ENDPOINT}/reschedule`, 'POST', body),
    onSuccess: (_, { newDate, newTime }) => {
      toast.success(RESCHEDULED_TOAST.title, { description: RESCHEDULED_TOAST.description(visitTime(newDate, newTime)) });
    },
    onSettled: refresh,
  });
}

export function useCancelBooking(id: number) {
  const refresh = useRefreshVisits();
  return useMutation<Cancellation, ApiError, void>({
    mutationFn: () => apiRequest(`${BOOKINGS_ENDPOINT}/${id}/cancel`, 'POST'),
    onSuccess: (result) => {
      toast.info(CANCELLED_TOAST.title, { description: cancellationResult(result) });
    },
    onSettled: refresh,
  });
}
