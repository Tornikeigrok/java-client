// Copy + assets for the auth page (sign in + register). Bracketed values are placeholders to replace with real details.
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { HERO_RATING } from '@/components/landing/constants/landing-hero-constants';

export const AUTH_LEFT = {
  quote: 'Your home,',
  quoteAccent: 'finally in order',
  proof: [`${HERO_RATING} average rating`, 'Insured & vetted organizers'],
};

export type Daylight = { from: number; greeting: string; wall: string; light: string; shade: string; ink: string; accent: string; slant: number };

export const DAYLIGHT: Daylight[] = [
  { from: 5, greeting: 'Good morning', wall: '#F4EEE4', light: '#FFFDF6', shade: '#E1D5C1', ink: '#1C1A17', accent: '#4A583D', slant: 24 },
  { from: 11, greeting: 'Good afternoon', wall: '#F3F0E8', light: '#FFFEFA', shade: '#DDD9CB', ink: '#1C1A17', accent: '#4A583D', slant: 12 },
  { from: 17, greeting: 'Good evening', wall: '#F2E6D6', light: '#FFF8EA', shade: '#DFCAAE', ink: '#1C1A17', accent: '#3E4A34', slant: -22 },
  { from: 20, greeting: 'Good evening', wall: '#27302B', light: '#4B5A54', shade: '#27302B', ink: '#FBFAF7', accent: '#C9D3BC', slant: -14 },
];

// The window's light: where it falls (in % of the panel), its panes, and how strong each row is, fading towards the floor.
export const WINDOW = { left: 20, top: -4, width: 66, height: 76, columns: 3, rowStrength: [1, 0.97, 0.9, 0.8] };

export const BRANCHES = [
  { x: 16, y: 2, width: 58, angle: 38, blur: 9, opacity: 0.45, seconds: 11 },
  { x: 84, y: -5, width: 66, angle: 118, blur: 3, opacity: 0.9, seconds: 8 },
  { x: 96, y: 12, width: 78, angle: 156, blur: 4, opacity: 0.85, seconds: 9.5 },
  { x: 98, y: 46, width: 62, angle: 186, blur: 7, opacity: 0.6, seconds: 12 },
];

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
