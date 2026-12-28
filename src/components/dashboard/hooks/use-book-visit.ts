import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { QuoteStatus } from '@/components/quotes/hooks/use-quote';
import { apiRequest, type ApiError } from '@/lib/utils/api-request';
import { REQUEST_SENT_TOAST } from '../constants/dashboard-photos-constants';

interface BookVisitBody {
    date: string;
    time: string;
    rooms: RoomsBody[];
    customerNote: string;
}

interface RoomsBody {
    name: string;
    images: File[]
}

function Body(data: BookVisitBody) {
    const formData = new FormData();
    formData.append('date', data.date);
    formData.append('time', data.time);
    data.rooms.forEach((room, i) => {
      formData.append(`rooms[${i}].name`, room.name);
      room.images.forEach((image) => formData.append(`rooms[${i}].images`, image));
    });
    formData.append('customerNote', data.customerNote);

    return formData;
}

export function useBookVisit() {
    const queryClient = useQueryClient();
    return useMutation<unknown, ApiError, BookVisitBody>({
        mutationFn: (data) => apiRequest("/api/bookings/schedule", "POST", Body(data)),
        // Here and not on the page, so it still shows if they leave while the photos upload.
        onSuccess: () => {
            toast.success(REQUEST_SENT_TOAST.title, { description: REQUEST_SENT_TOAST.description });
            queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
        },
    })
}

export type BookingStatus = 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface BookingRoom {
  name: string;
  imageUrls: string[];
}

export interface Booking {
  id: number;
  /** "YYYY-MM-DD". */
  date: string;
  /** "HH:mm:ss", 24-hour. */
  time: string;
  status: BookingStatus;
  /** Missing until a quote is sent. */
  quoteStatus?: QuoteStatus | null;
  customerNote: string | null;
  reschedulesLeft?: number;
  rooms: BookingRoom[];
}

export function useFetchAllBookings() {
    return useQuery<Booking[]>({
        queryKey: ['/api/bookings'],
        queryFn: () => apiRequest("/api/bookings", "GET"),
    })
}
