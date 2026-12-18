// Copy + assets for the auth page (sign in + register). Bracketed values are placeholders to replace with real details.
import { HERO_IMAGES, HERO_RATING } from '@/components/landing/constants/landing-hero-constants';

export const AUTH_PHOTO = HERO_IMAGES.main;

export const AUTH_LEFT = {
  chipTitle: 'Same crew',
  chipBody: 'every visit',
  quote: 'Your home,',
  quoteAccent: 'exactly how you left it',
  proof: [`${HERO_RATING} average rating`, 'Insured & vetted crews'],
};

export const LOGIN_RIGHT = {
  eyebrow: 'Welcome back',
  title: 'Sign',
  accent: 'in',
  body: 'Manage your visits, reschedule in a tap, and message your crew.',
  submit: 'Sign in',
  newHere: 'New to Tidyhaus?',
  newHereLink: 'Register to schedule a visit',
};

export const REGISTER_RIGHT = {
  eyebrow: 'Join Tidyhaus',
  title: 'Create',
  accent: 'account',
  body: 'Book visits, keep the same crew every time, and reschedule in a tap.',
  submit: 'Create account',
  passwordHint: 'At least 8 characters.',
  haveAccount: 'Already have an account?',
  haveAccountLink: 'Sign in',
};

export type AuthMode = 'login' | 'register';

// Delay (ms) between each form element's entrance.
export const AUTH_STAGGER_MS = 70;
