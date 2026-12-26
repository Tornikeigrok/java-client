import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { DEPOSIT } from '@/constants/deposit';

export const QUOTE_REVIEW_META = { title: `Review booking · ${BRAND_NAME}` };

export const QUOTE_REVIEW_COPY = {
  booking: (id: number) => `Booking #${id}`,
  visit: 'Visit',
  customer: 'Customer',
  status: 'Status',
  note: 'Customer note',
  noNote: 'No note left.',
  rooms: 'Rooms',
  photoAlt: (room: string, number: number) => `${room}, photo ${number}`,
  opensInNewTab: '(opens full size in a new tab)',
  loading: 'Getting the booking…',
  error: { title: 'We couldn’t load this booking.', retry: 'Try again' },
};

// Photo links from the API work for an hour. Reusing them for half of that keeps photos from reloading on every return to the tab.
export const BOOKING_REVIEW_STALE_MS = 30 * 60 * 1000;

export const QUOTE_FORM_COPY = {
  title: 'Send a quote',
  hint: `The customer gets an email right away and pays a ${DEPOSIT} deposit to accept. A sent quote can’t be changed here.`,
  price: 'Price (USD)',
  pricePlaceholder: '249.50',
  expiresOn: 'Last day to accept',
  note: 'Note to the customer (optional)',
  notePlaceholder: 'What’s included, how long it takes…',
  submit: 'Send quote',
  sending: 'Sending…',
  sent: { title: 'Quote sent.', body: (email: string) => `We’re emailing it to ${email} now.` },
};

export const QUOTE_FORM_ERRORS = {
  price: 'Enter a price above 0, like 249.50.',
  expiresOn: 'Pick a day.',
  expired: 'Pick today or later.',
  afterVisit: 'Pick a day no later than the visit.',
  note: 'Keep the note under 1,000 characters.',
  conflict: 'This booking already has a quote, or is no longer waiting for one.',
  rejected: 'The quote wasn’t accepted. Check the price and the last day, then try again.',
  failed: 'We couldn’t send the quote. Please try again in a moment.',
};

export const QUOTE_NOTE_MAX_LENGTH = 1000;
// How long a customer gets to answer, unless the visit comes sooner.
export const QUOTE_VALID_DAYS = 7;
