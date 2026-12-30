// Copy + assets for the auth page (sign in + register). Bracketed values are placeholders to replace with real details.
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const AUTH_LEFT = {
  quote: 'Your space,',
  quoteAccent: 'finally in order',
  proof: ['Quote in 48 hours', 'Nothing leaves without your OK'],
};

export const LINE_FIELD = {
  gap: 22,
  length: 32,
  radius: 140,
  turn: 1.45,
  push: 16,
  breakRate: 9,
  settleRate: 3,
  holdMs: 500,
  waveMs: 1300,
  rest: '#5E6E4F',
  loose: '#3E4A34',
  restAlpha: 0.3,
  looseAlpha: 0.7,
};

export const LOGIN_RIGHT = {
  eyebrow: 'Welcome back',
  title: 'Sign',
  accent: 'in',
  body: 'Manage your visits, reschedule in a tap, and message your organizer.',
  submit: 'Sign in',
  submitting: 'Signing in…',
  newHere: 'New to Dwellody?',
  newHereLink: 'Register to schedule a visit',
};

export const REGISTER_RIGHT = {
  eyebrow: 'Join Dwellody',
  title: 'Create',
  accent: 'account',
  body: 'Book visits, keep the same organizer every time, and reschedule in a tap.',
  submit: 'Create account',
  submitting: 'Creating account…',
  passwordHint: 'At least 8 characters',
  haveAccount: 'Already have an account?',
  haveAccountLink: 'Sign in',
  legal: 'By creating an account you agree to our',
};

export const GOOGLE_SIGN_IN = {
  label: 'Continue with Google',
  pending: 'Opening Google…',
  divider: 'or',
  legal: 'By continuing with Google you agree to our',
};

export type AuthMode = 'login' | 'register';

// Server-side failures shown in the form's alert banner.
export const AUTH_ERRORS = {
  invalidCredentials: 'Incorrect email or password. Please try again.',
  emailTaken: 'An account with this email already exists. Try signing in instead.',
  tooManyAttempts: 'Too many attempts. Please wait a moment and try again.',
  google: "Google sign-in didn't go through. Please try again or use your email.",
  network: "We couldn't reach the server. Check your connection and try again.",
  generic: 'Something went wrong on our end. Please try again.',
};

export const FORGOT_PASSWORD_ROUTE = '/forgot-password';
export const FORGOT_PASSWORD_ENDPOINT = '/api/auth/forgot-password';
export const RESET_PASSWORD_ENDPOINT = '/api/auth/reset-password';

export const SIGN_IN_META = { title: `Sign in · ${BRAND_NAME}` };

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
