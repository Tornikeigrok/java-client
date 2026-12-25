import { z } from 'zod';
import { toDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import type { ApiError } from '@/lib/utils/api-request';
import { QUOTE_FORM_ERRORS as ERRORS, QUOTE_NOTE_MAX_LENGTH, QUOTE_VALID_DAYS } from '../constants/quote-review-constants';

// Same limits as the API: at most 8 digits before the point and 2 after. Dates are "YYYY-MM-DD", so they compare as text.
export const quoteSchema = (visitDate: string) =>
  z.object({
    price: z.string().trim().regex(/^\d{1,8}(\.\d{1,2})?$/, ERRORS.price).refine((price) => Number(price) > 0, ERRORS.price),
    expiresOn: z
      .string()
      .min(1, ERRORS.expiresOn)
      .refine((day) => !day || day >= toDateKey(new Date()), ERRORS.expired)
      .refine((day) => day <= visitDate, ERRORS.afterVisit),
    organizerNote: z.string().trim().max(QUOTE_NOTE_MAX_LENGTH, ERRORS.note),
  });

export type QuoteFields = z.infer<ReturnType<typeof quoteSchema>>;

export function defaultExpiry(visitDate: string, now: Date) {
  const day = toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + QUOTE_VALID_DAYS));
  return day < visitDate ? day : visitDate;
}

// Open until the end of the chosen day, but never past the start of the visit.
export function expiresAt(day: string, visitDate: string, visitTime: string) {
  const dayEnd = new Date(`${day}T23:59`);
  const visitStart = new Date(`${visitDate}T${visitTime}`);
  return (dayEnd < visitStart ? dayEnd : visitStart).toISOString();
}

export function quoteProblem({ status }: ApiError) {
  if (status === 409) return ERRORS.conflict;
  if (status === 400) return ERRORS.rejected;
  return ERRORS.failed;
}
