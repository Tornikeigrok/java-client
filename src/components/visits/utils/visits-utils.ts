import type { Booking, BookingRoom } from '@/components/dashboard/hooks/use-book-visit';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { formatPrice } from '@/components/quotes/utils/quotes-utils';
import type { ApiError } from '@/lib/utils/api-request';
import { CANCELLED_TOAST, CHANGE_ERROR, FREE_CHANGE_NOTICE_MS } from '../constants/visits-constants';
import type { Cancellation } from '../hooks/use-reschedule';

const roomList = new Intl.ListFormat('en-US');

export const roomNames = (rooms: BookingRoom[]) => roomList.format(rooms.map(({ name }) => name));

export const photoCount = (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'}`;

export const isUpcoming = ({ date, status }: Booking, today: string) => date >= today && (status === 'REQUESTED' || status === 'CONFIRMED');

export const splitVisits = (bookings: Booking[], today: string) => ({
  upcoming: bookings.filter((booking) => isUpcoming(booking, today)).reverse(),
  past: bookings.filter((booking) => !isUpcoming(booking, today)),
});

export const visitTime = (date: string, time: string) =>
  `${fromDateKey(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${formatTime(time)}`;

export const isLateChange = ({ date, time }: Pick<Booking, 'date' | 'time'>, now: Date) =>
  new Date(`${date}T${time}`).getTime() - now.getTime() < FREE_CHANGE_NOTICE_MS;

export type RescheduleBlocker = 'late' | 'limit';

export function rescheduleBlocker(visit: Booking, now: Date): RescheduleBlocker | null {
  if (isLateChange(visit, now)) return 'late';
  return visit.reschedulesLeft === 0 ? 'limit' : null;
}

export const changeProblem = ({ status, message }: ApiError) => (status === 400 || status === 409 ? message : CHANGE_ERROR);

export function cancellationResult({ fee, refund }: Cancellation) {
  if (fee > 0 && refund > 0) return CANCELLED_TOAST.partial(formatPrice(fee), formatPrice(refund));
  if (fee > 0) return CANCELLED_TOAST.fee(formatPrice(fee));
  return refund > 0 ? CANCELLED_TOAST.refund(formatPrice(refund)) : CANCELLED_TOAST.none;
}
