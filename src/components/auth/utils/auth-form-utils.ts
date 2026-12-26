import type { ApiError } from '@/lib/utils/api-request';
import { AUTH_ERRORS, AUTH_STAGGER_MS, RESET_ERRORS, type AuthMode } from '../constants/auth-constants';

// A filled box. The auth pages use the lines below; the admin quote form still uses this.
export const INPUT =
  'h-14 w-full rounded-[14px] border border-transparent bg-[#F1ECE3] px-4 text-[16px] text-[#1C1A17] placeholder:text-[#A39C90] outline-none transition-[background-color,border-color,box-shadow] duration-200 hover:bg-[#ECE6DB] focus:border-[#1C1A17] focus:bg-[#FBFAF7] focus:ring-4 focus:ring-[#5E6E4F]/12 aria-invalid:border-[#B4432F] aria-invalid:bg-[#FBFAF7] aria-invalid:focus:ring-[#B4432F]/12';
// Every auth form (sign in, register, password reset): a bare input on a hairline, which draws itself in green on focus and
// in red on an error. The label and input leave no gap, so a click above the line focuses the field. The show-password icon
// ends flush with the line.
export const ROW =
  "group/row relative border-b border-[#1C1A17]/25 transition-colors duration-300 hover:border-[#1C1A17]/60 after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-[#5E6E4F] after:content-[''] motion-safe:after:transition-transform motion-safe:after:duration-500 motion-safe:after:ease-[cubic-bezier(0.16,1,0.3,1)] has-[:is(input,select):focus]:after:scale-x-100 has-[:is(input,select)[aria-invalid=true]]:after:scale-x-100 has-[:is(input,select)[aria-invalid=true]]:after:bg-[#B4432F] [&_button]:-right-[11px]";
export const ROW_LABEL = 'block flex-1 cursor-text text-[13px] text-[#6F685D] transition-colors duration-300 group-has-[:is(input,select):focus]/row:text-[#5E6E4F]';
export const ROW_INPUT =
  'peer block w-full bg-transparent pt-1.5 pb-3 text-[19px] leading-7 tracking-[-0.015em] text-[#1C1A17] placeholder:text-[#A39C90] outline-none autofill:shadow-[inset_0_0_0_100px_#FBFAF7]';
export const FIELD = 'flex flex-col gap-2 motion-safe:animate-item-in';
// The question and link under a form, at either end of the line.
export const SWITCH_ROW = 'mt-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[14px] text-[#7A7368] motion-safe:animate-item-in short:mt-5';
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
