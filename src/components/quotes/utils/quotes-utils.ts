import type { ApiError } from '@/lib/utils/api-request';
import { QUOTE_CONTACT_EMAIL, QUOTE_COPY, QUOTE_ERRORS } from '../constants/quotes-constants';
import type { Quote, QuoteStage } from '../hooks/use-quote';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// "$110", but "$110.50".
export const formatPrice = (price: number) => dollars.format(price).replace(/\.00$/, '');

// Calendar days, not 24-hour ones: tonight at 11:59 is 0, tomorrow is 1. Rounded, because clock changes make some days 23 or 25 hours.
export function daysUntil(end: Date, now: Date) {
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((midnight(end) - midnight(now)) / 86_400_000);
}

export const quoteStage = ({ status, bookingStatus }: Pick<Quote, 'status' | 'bookingStatus'>): QuoteStage =>
  bookingStatus === 'COMPLETED' ? 'COMPLETED' : status;

export const questionLink = (quoteId: number) =>
  `mailto:${QUOTE_CONTACT_EMAIL}?subject=${encodeURIComponent(QUOTE_COPY.emailSubject(quoteId))}`;

// 400 is an id that isn't a number, so there's no such quote either.
export const isMissing = ({ status }: ApiError) => status === 404 || status === 400;

export const answerProblem = ({ status }: ApiError) => (status === 409 ? QUOTE_ERRORS.closed : QUOTE_ERRORS.answer);
