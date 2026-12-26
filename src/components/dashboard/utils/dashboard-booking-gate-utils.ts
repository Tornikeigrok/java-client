import type { SignInResponse } from '@/components/auth/hooks/use-login';

export type BookingBlocker = 'email' | 'address';

const isMissing = (part?: string | null) => part !== undefined && !part?.trim();

export function bookingBlocker({ verified, street, city, state, zip }: SignInResponse): BookingBlocker | null {
  if (!verified) return 'email';
  return [street, city, state, zip].some(isMissing) ? 'address' : null;
}
