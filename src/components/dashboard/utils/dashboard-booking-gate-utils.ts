import type { SignInResponse } from '@/components/auth/hooks/use-login';
import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';
import type { Booking } from '../hooks/use-book-visit';

export type BookingBlocker = 'email' | 'address' | 'requests';

const isMissing = (part?: string | null) => part !== undefined && !part?.trim();

export const hasMaxRequests = (bookings: Booking[], today: string) =>
  bookings.filter(({ date, status }) => status === 'REQUESTED' && date >= today).length >= MAX_OPEN_REQUESTS;

export function bookingBlocker({ verified, street, city, state, zip }: SignInResponse, maxRequests = false): BookingBlocker | null {
  if (!verified) return 'email';
  if ([street, city, state, zip].some(isMissing)) return 'address';
  return maxRequests ? 'requests' : null;
}
