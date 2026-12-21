import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const SETTINGS_META = {
  title: `Settings · ${BRAND_NAME}`,
  description: `Your ${BRAND_NAME} profile, email verification and session.`,
};

export const SETTINGS_HEADING = { eyebrow: 'Settings', title: 'Your', accent: 'account' };

export const SETTINGS_ROWS = {
  profile: { title: 'Profile', description: 'How your organizer knows you.' },
  verification: { title: 'Email verification', description: 'Needed before you book a visit.' },
  session: { title: 'Session', description: 'Where you’re signed in.' },
};

export const PROFILE_FIELDS = [
  { key: 'firstName', label: 'First name' },
  { key: 'lastName', label: 'Last name' },
  { key: 'email', label: 'Email' },
] as const;

export const VERIFICATION_COPY = {
  verified: 'Verified',
  pending: 'Pending',
  verifiedBody: 'You can book visits and get reminders.',
  pendingBody: 'Open the link we sent to your inbox to start booking.',
};

export const SESSION_COPY = {
  device: 'This device',
  active: 'Active now',
  logout: 'Log out',
  loggingOut: 'Logging out…',
  error: "We couldn't log you out. Please try again.",
};

// Delay (ms) between each block's entrance.
export const SETTINGS_STAGGER_MS = 90;
