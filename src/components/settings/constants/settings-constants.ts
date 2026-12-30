import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const SETTINGS_META = {
  title: `Settings · ${BRAND_NAME}`,
  description: `Your ${BRAND_NAME} profile, email verification and session.`,
};

export const SETTINGS_HEADING = { eyebrow: 'Settings', title: 'Your', accent: 'account' };

export const SETTINGS_ROWS = {
  profile: { title: 'Profile', description: 'How your organizer knows you.' },
  points: { title: 'Points', description: 'Every visit counts toward a free one.' },
  verification: { title: 'Email verification', description: 'Needed before you book a visit.' },
  address: { title: 'Address', description: 'Your home or workplace, wherever we’ll visit.' },
  feedback: { title: 'Review', description: 'Tell us how we’re doing.' },
  session: { title: 'Session', description: 'Where you’re signed in.' },
  stripe_portal: { title: 'Billing', description: 'Your payments and receipts.' },
};

export const PROFILE_FIELDS = [
  { key: 'firstName', label: 'First name' },
  { key: 'lastName', label: 'Last name' },
  { key: 'email', label: 'Email' },
] as const;

export const POINTS_ENDPOINT = '/api/points';

export const POINTS_COPY = {
  unit: 'points',
  progress: 'Points toward a free visit',
  free: 'Your next visit is free.',
  almost: 'One more home visit, and the next is free.',
  left: (visits: number) => `${visits} home visits to go until a free one.`,
  rules: (perVisit: number, perWorkplaceVisit: number, goal: number) =>
    `You earn ${perVisit} points for every home visit and ${perWorkplaceVisit} for every workplace visit. We add them once our team has visited and finished organizing. Reach ${goal} points, and your next visit is free.`,
  loading: 'Getting your points…',
  error: 'We couldn’t load your points.',
  retry: 'Try again',
};

export const VERIFICATION_COPY = {
  verified: 'Verified',
  pending: 'Pending',
  verifiedBody: 'You can book visits and get reminders.',
  pendingBody: 'Verify your email to start booking.',
};

export const SEND_CODE_ENDPOINT = '/api/email/email-code';
export const VERIFY_EMAIL_ENDPOINT = '/api/email/verify-email';
export const VERIFY_EMAIL_RESEND_ENDPOINT = '/api/email/resend-verify-code';

export const EMAIL_CODE_LENGTH = 6;
export const EMAIL_CODE_RESEND_SECONDS = 30;
// Matches the server's attempt limit window.
export const EMAIL_CODE_LOCK_MS = 15 * 60 * 1000;
export const LOCK_KEY = "email_verification_locked_time";

export const EMAIL_CODE_COPY = {
  open: 'Verify email',
  title: 'Six digits to open up.',
  body: 'We sent your code to',
  inputLabel: '6-digit verification code',
  hint: 'Good for 15 minutes.',
  sending: 'Sending your code…',
  verifying: 'Checking your code…',
  resend: 'Send a new code',
  resendIn: 'New code in',
  codeResent: 'New code resent',
  doneTitle: 'You’re all set.',
  doneBody: 'Your email is verified. You can book visits now.',
  done: 'Done',
  errors: {
    invalidCode: 'That code is wrong or has expired. Try again or send a new one.',
    send: 'We couldn’t send your code. Please try again.',
    verify: 'We couldn’t verify your email. Please try again.',
    tooManyAttempts: 'Too many attempts. Please wait 15 minutes and try again.',
    tooManyCodes: 'You’ve requested too many codes. Use the latest one we sent, or wait 15 minutes.',
    network: 'We couldn’t reach the server. Check your connection and try again.',
  },
};

export const BILLING_PORTAL_ENDPOINT = '/api/billing/portal';

export const BILLING_COPY = {
  label: 'Payment history',
  body: 'Opens securely on Stripe.',
  open: 'Manage billing',
  opening: 'Opening…',
  empty: 'No payments yet',
  emptyBody: 'They’ll be here after your first deposit.',
  error: 'We couldn’t open billing. Please try again.',
  tooMany: 'Too many tries. Please wait 15 minutes and try again.',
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
