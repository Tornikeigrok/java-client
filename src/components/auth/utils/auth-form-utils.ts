import type { ApiError } from '@/lib/utils/api-request';
import { AUTH_ERRORS, AUTH_STAGGER_MS, RESET_ERRORS, type AuthMode } from '../constants/auth-constants';

// Shared by every auth form (sign in, register, forgot password).
export const INPUT =
  'h-14 w-full rounded-[14px] border border-transparent bg-[#F1ECE3] px-4 text-[16px] text-[#1C1A17] placeholder:text-[#A39C90] outline-none transition-[background-color,border-color,box-shadow] duration-200 hover:bg-[#ECE6DB] focus:border-[#1C1A17] focus:bg-[#FBFAF7] focus:ring-4 focus:ring-[#5E6E4F]/12 aria-invalid:border-[#B4432F] aria-invalid:bg-[#FBFAF7] aria-invalid:focus:ring-[#B4432F]/12';
export const LABEL = 'text-[12px] font-semibold tracking-[0.14em] text-[#4A463F] uppercase';
export const FIELD = 'flex flex-col gap-2 motion-safe:animate-item-in';
export const SWITCH_LINK = 'font-medium text-[#1C1A17] underline decoration-[#1C1A17]/30 underline-offset-4 transition-colors hover:decoration-[#1C1A17]';

export const enter = (step: number) => ({ animationDelay: `${step * AUTH_STAGGER_MS}ms` });

// Links an input to its error message for screen readers and the invalid style.
export const errorProps = (errorId: string, message?: string) => ({
  'aria-invalid': !!message,
  'aria-describedby': message ? errorId : undefined,
});

// Turns a failed auth request into copy that never leaks raw server text.
export function authErrorMessage(error: ApiError, mode: AuthMode) {
  if (error.status === undefined) return AUTH_ERRORS.network;
  if (error.status === 429) return AUTH_ERRORS.tooManyAttempts;
  if (mode === 'login' && (error.status === 400 || error.status === 401)) return AUTH_ERRORS.invalidCredentials;
  if (mode === 'register' && error.status === 409) return AUTH_ERRORS.emailTaken;
  return AUTH_ERRORS.generic;
}

export function resetErrorMessage(error: ApiError, action: 'send' | 'reset') {
  if (error.status === undefined) return AUTH_ERRORS.network;
  if (error.status === 429) return action === 'send' ? RESET_ERRORS.tooManyCodes : RESET_ERRORS.tooManyAttempts;
  if (action === 'reset' && error.status === 403) return RESET_ERRORS.invalidCode;
  return AUTH_ERRORS.generic;
}
