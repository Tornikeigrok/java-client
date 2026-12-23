// Copy + assets for the auth page (sign in + register). Bracketed values are placeholders to replace with real details.
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { HERO_RATING } from '@/components/landing/constants/landing-hero-constants';

export const AUTH_LEFT = {
  quote: 'Your home,',
  quoteAccent: 'finally in order',
  hint: 'Go on, make a mess.',
  proof: [`${HERO_RATING} average rating`, 'Insured & vetted organizers'],
};

export type ShelfItem = { x: number; y: number; w: number; h: number; mx: number; my: number; mr: number; bg: string; round: string; label?: string; dark?: boolean };

export const SHELF_BOARDS = [36, 66, 94];

const BOOK = { y: 0, w: 4.2, round: '2px' };
const jar = (fill: string) => `linear-gradient(#1C1A17 0 14%, #FBFAF7 14% 30%, ${fill} 30%)`;
const WEAVE = 'repeating-linear-gradient(90deg, #C4A77D 0 4px, #B5966B 4px 8px)';

export const SHELF_ITEMS: ShelfItem[] = [
  { ...BOOK, x: 10, h: 24, y: 12, mx: 20, my: 70, mr: -62, bg: '#1C1A17' },
  { ...BOOK, x: 14.8, h: 22, y: 14, mx: 48, my: 58, mr: 18, bg: '#3E4A34' },
  { ...BOOK, x: 19.6, h: 21, y: 15, mx: 8, my: 40, mr: -25, bg: '#5E6E4F' },
  { ...BOOK, x: 24.4, h: 19, y: 17, mx: 70, my: 30, mr: 40, bg: '#8E9C7B' },
  { ...BOOK, x: 29.2, h: 17, y: 19, mx: 35, my: 80, mr: -80, bg: '#C9D3BC' },
  { x: 42, y: 25, w: 17, h: 11, mx: 55, my: 72, mr: -14, bg: '#FBFAF7', round: '3px', label: 'Photos' },
  { x: 74, y: 27, w: 9, h: 9, mx: 82, my: 84, mr: 22, bg: '#CDB48E', round: '2px 2px 10px 10px' },
  { x: 71.5, y: 14, w: 14, h: 14, mx: 40, my: 18, mr: 0, bg: '#7C8C6A', round: '999px' },
  { x: 10, y: 52, w: 8.5, h: 14, mx: 28, my: 62, mr: -35, bg: jar('#E3CFA8'), round: '3px 3px 7px 7px' },
  { x: 20, y: 52, w: 8.5, h: 14, mx: 66, my: 62, mr: 55, bg: jar('#C98F5E'), round: '3px 3px 7px 7px' },
  { x: 30, y: 52, w: 8.5, h: 14, mx: 4, my: 74, mr: -15, bg: jar('#C9D3BC'), round: '3px 3px 7px 7px' },
  { x: 40, y: 52, w: 8.5, h: 14, mx: 84, my: 52, mr: -20, bg: jar('#EDE4D3'), round: '3px 3px 7px 7px' },
  { x: 60, y: 61.6, w: 22, h: 4.4, mx: 12, my: 26, mr: -18, bg: '#5E6E4F', round: '3px' },
  { x: 60, y: 57.2, w: 22, h: 4.4, mx: 46, my: 40, mr: 28, bg: '#FBFAF7', round: '3px' },
  { x: 60, y: 52.8, w: 22, h: 4.4, mx: 60, my: 14, mr: -8, bg: '#C9D3BC', round: '3px' },
  { x: 10, y: 79, w: 24, h: 15, mx: 2, my: 84, mr: 8, bg: WEAVE, round: '4px 4px 8px 8px', label: 'Linens' },
  { x: 37, y: 79, w: 24, h: 15, mx: 50, my: 82, mr: -12, bg: WEAVE, round: '4px 4px 8px 8px', label: 'Toys' },
  { x: 66, y: 81, w: 22, h: 13, mx: 70, my: 76, mr: 16, bg: '#1C1A17', round: '3px', label: 'Papers', dark: true },
];
// Delay before the heap tidies itself on load (ms).
export const SHELF_TIDY_DELAY_MS = 500;

// Cursor push, in stage %: items within `radius` of the pointer are shoved up to `distance` away and tipped up to
// `tilt` degrees, strongest right under the cursor. `push` / `settle` = how fast they react and fall back (per second).
export const SHELF_PUSH = { radius: 26, distance: 14, tilt: 32, push: 14, settle: 4 };

export const LOGIN_RIGHT = {
  eyebrow: 'Welcome back',
  title: 'Sign',
  accent: 'in',
  body: 'Manage your visits, reschedule in a tap, and message your organizer.',
  submit: 'Sign in',
  submitting: 'Signing in…',
  newHere: 'New to Tidyhaus?',
  newHereLink: 'Register to schedule a visit',
};

export const REGISTER_RIGHT = {
  eyebrow: 'Join Tidyhaus',
  title: 'Create',
  accent: 'account',
  body: 'Book visits, keep the same organizer every time, and reschedule in a tap.',
  submit: 'Create account',
  submitting: 'Creating account…',
  passwordHint: 'At least 8 characters.',
  haveAccount: 'Already have an account?',
  haveAccountLink: 'Sign in',
};

export type AuthMode = 'login' | 'register';

// Server-side failures shown in the form's alert banner.
export const AUTH_ERRORS = {
  invalidCredentials: 'Incorrect email or password. Please try again.',
  emailTaken: 'An account with this email already exists. Try signing in instead.',
  tooManyAttempts: 'Too many attempts. Please wait a moment and try again.',
  network: "We couldn't reach the server. Check your connection and try again.",
  generic: 'Something went wrong on our end. Please try again.',
};

export const FORGOT_PASSWORD_ROUTE = '/forgot-password';
export const FORGOT_PASSWORD_ENDPOINT = '/api/auth/forgot-password';
export const RESET_PASSWORD_ENDPOINT = '/api/auth/reset-password';

export const FORGOT_PASSWORD_META = {
  title: `Reset your password · ${BRAND_NAME}`,
  description: `Get back into your ${BRAND_NAME} account.`,
};

export const FORGOT_PASSWORD_REQUEST = {
  heading: {
    eyebrow: 'Forgot password',
    title: 'Reset',
    accent: 'password',
    body: "Enter your account email and we'll send you a 6-digit code.",
  },
  submit: 'Send code',
  submitting: 'Sending code…',
  remembered: 'Remembered it?',
  signIn: 'Sign in',
};

export const FORGOT_PASSWORD_RESET = {
  heading: { eyebrow: 'Check your email', title: 'New', accent: 'password' },
  // Conditional on purpose: the server never says whether the email has an account.
  body: (email: string) => `If ${email} has an account, a 6-digit code is on its way. It's good for 15 minutes.`,
  codeLabel: 'Code',
  passwordLabel: 'New password',
  submit: 'Save password',
  submitting: 'Saving password…',
  resend: 'Send a new code',
  resending: 'Sending code…',
  resendIn: 'New code in',
  resent: 'New code sent. Only the latest one works.',
  changeEmail: 'Use a different email',
};

export const FORGOT_PASSWORD_DONE = {
  heading: {
    eyebrow: 'All set',
    title: 'Password',
    accent: 'updated',
    body: 'You can sign in with your new password now.',
  },
  signIn: 'Go to sign in',
};

export const RESET_ERRORS = {
  invalidCode: 'That code is wrong or has expired. Try again or send a new one.',
  tooManyCodes: "You've requested too many codes. Use the latest one we sent, or wait 15 minutes.",
  tooManyAttempts: 'Too many attempts. Please wait 15 minutes and try again.',
};

// Delay (ms) between each form element's entrance.
export const AUTH_STAGGER_MS = 70;
