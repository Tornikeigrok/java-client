import { DEPOSIT } from '@/constants/deposit';
import type { Booking, BookingStatus } from '../hooks/use-book-visit';

export const BOOKINGS_COPY = {
  title: 'Your visits,',
  accent: 'all in one place.',
  seeAll: 'View all visits',
  loading: 'Getting your visits…',
  empty: { title: 'No visits yet.', body: 'Pick a day above, and your first one will show up here.' },
  error: { title: 'We couldn’t load your visits.', body: 'Something went wrong on the way. Please try again in a moment.', retry: 'Try again' },
};

// Said once, beside the list. The first status here that any visit has decides which one.
export const BOOKINGS_NOTES: { status: BookingStatus; text: string }[] = [
  { status: 'REQUESTED', text: `Requested slots are held for you while we look over your photos. Once you accept the quote with a ${DEPOSIT} deposit, your visit is confirmed.` },
  { status: 'CONFIRMED', text: 'Your deposit is paid, and the time is yours. No need to tidy before we arrive.' },
];

// `done` counts finished steps out of BOOKING_STEP_COUNT: request, quote, visit. A cancelled visit has none to show.
export const BOOKING_STEP_COUNT = 3;
export const BOOKING_STATUS: Record<BookingStatus, { label: string; done: number }> = {
  REQUESTED: { label: 'Waiting for quote', done: 1 },
  CONFIRMED: { label: 'Confirmed', done: 2 },
  COMPLETED: { label: 'Completed', done: 3 },
  CANCELLED: { label: 'Cancelled', done: 0 },
};

// A requested visit is waiting for us until its quote is sent, and for the customer after that.
export const statusLabel = ({ status, quoteStatus }: Pick<Booking, 'status' | 'quoteStatus'>) => {
  if (status === 'REQUESTED' && quoteStatus === 'SENT') return 'Quote ready';
  if (status === 'REQUESTED' && quoteStatus === 'EXPIRED') return 'Quote expired';
  return BOOKING_STATUS[status].label;
};

// Visits shown on the overview. The rest are on the visits page.
export const MAX_OVERVIEW_BOOKINGS = 3;

// Photos shown per booking, one per room. The last one counts any rooms left over.
export const MAX_ROOM_THUMBS = 3;
