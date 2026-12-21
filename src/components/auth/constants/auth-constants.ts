// Copy + assets for the auth page (sign in + register). Bracketed values are placeholders to replace with real details.
import { HERO_IMAGES, HERO_RATING } from '@/components/landing/constants/landing-hero-constants';

export const AUTH_PHOTO = HERO_IMAGES.main;

export const AUTH_LEFT = {
  chipTitle: 'Same organizer',
  chipBody: 'every visit',
  quote: 'Your home,',
  quoteAccent: 'finally in order',
  proof: [`${HERO_RATING} average rating`, 'Insured & vetted organizers'],
};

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

// Delay (ms) between each form element's entrance.
export const AUTH_STAGGER_MS = 70;
