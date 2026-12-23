import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/utils/api-request';
import { AVAILABILITY_ENDPOINT } from '../constants/dashboard-calendar-constants';

export interface Slot {
  id: number;
  /** "HH:mm", 24-hour. */
  time: string;
}

export interface DayAvailability {
  /** "YYYY-MM-DD". */
  date: string;
  slots: Slot[];
}

// Open visit times from today on, grouped by day. The API sorts days and times, and leaves out days with nothing open.
export function useAvailability() {
  return useQuery({
    queryKey: [AVAILABILITY_ENDPOINT],
    queryFn: () => apiRequest<DayAvailability[]>(AVAILABILITY_ENDPOINT, 'GET'),
  });
}
