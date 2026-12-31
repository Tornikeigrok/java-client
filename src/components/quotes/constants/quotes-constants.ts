import { CALENDAR_ID, DASHBOARD_HOME_ROUTE, VISITS_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { DEPOSIT } from '@/constants/deposit';
import type { BalanceStatus, DeclineReason, QuoteStage } from '../hooks/use-quote';

export const QUOTES_ENDPOINT = '/api/quotes';

export const QUOTE_META = {
  title: `Your quote · ${BRAND_NAME}`,
  description: `See and answer your ${BRAND_NAME} quote.`,
};

export const QUOTE_HEADING: Record<QuoteStage, { title: string; accent: string; body: string }> = {
  SENT: {
    title: 'Your quote',
    accent: 'is ready.',
    body: `We’ve looked through your photos and priced your visit. Accept it with a ${DEPOSIT} deposit, and the time is yours.`,
  },
  ACCEPTED: {
    title: 'You’re booked,',
    accent: 'see you soon.',
    body: 'Your deposit is paid and your visit is confirmed. We’re emailing you the details. No need to tidy before we arrive.',
  },
  COMPLETED: {
    title: 'All done,',
    accent: 'enjoy your space.',
    body: 'Your visit is complete. Thank you for having us.',
  },
  CANCELLED: {
    title: 'Visit cancelled,',
    accent: 'maybe next time.',
    body: 'This visit won’t go ahead, and there’s nothing more to do. You’re welcome back any time.',
  },
  DECLINED: {
    title: 'Quote declined,',
    accent: 'thanks for telling us.',
    body: 'Your visit is cancelled, and there’s nothing more to do. You’re welcome back any time.',
  },
  EXPIRED: {
    title: 'This quote',
    accent: 'has expired.',
    body: 'It wasn’t answered in time, so it can no longer be accepted. If you’d still like the visit, contact us.',
  },
};

// The steps above the heading. The last one says how it ended.
export const QUOTE_STEPS: Record<QuoteStage, string[]> = {
  SENT: ['Request received', 'Quote ready', 'Confirmed'],
  ACCEPTED: ['Request received', 'Quote accepted', 'Confirmed'],
  COMPLETED: ['Request received', 'Quote accepted', 'Visit completed'],
  CANCELLED: ['Request received', 'Quote accepted', 'Cancelled'],
  DECLINED: ['Request received', 'Quote ready', 'Declined'],
  EXPIRED: ['Request received', 'Quote ready', 'Expired'],
};

export const QUOTE_BACK = { label: 'All visits', to: VISITS_ROUTE };

export const QUOTE_COPY = {
  steps: 'Progress',
  loading: 'Getting your quote…',
  price: 'Your total',
  deposit: `Deposit to accept (${DEPOSIT})`,
  depositPaid: 'Deposit paid',
  remaining: 'Remaining balance',
  acceptBy: 'Accept by',
  daysLeft: (days: number) => (days <= 0 ? 'Ends today' : days === 1 ? 'Ends tomorrow' : `${days} days left`),
  accept: 'Accept quote',
  decline: 'Decline',
  confirmingPayment: 'Confirming your payment…',
  question: 'Questions about this quote?',
  contactUs: 'Contact us',
  contactAbout: (id: number) => `Question about quote #${id}`,
  note: `A note from ${BRAND_NAME}`,
  visit: 'Your visit',
  rooms: 'What’s included',
  photoAlt: (room: string, number: number) => `${room}, photo ${number}`,
};

export const QUOTE_RESULT: Record<Exclude<QuoteStage, 'SENT'>, { label: string; link: { label: string; to: string | { pathname: string; hash: string } } }> = {
  ACCEPTED: { label: 'Quote accepted', link: { label: 'See your visits', to: VISITS_ROUTE } },
  COMPLETED: { label: 'Visit completed', link: { label: 'See your visits', to: VISITS_ROUTE } },
  CANCELLED: { label: 'Visit cancelled', link: { label: 'Find another day', to: { pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID } } },
  DECLINED: { label: 'Quote declined', link: { label: 'Find another day', to: { pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID } } },
  EXPIRED: { label: 'Quote expired', link: { label: 'Back to your dashboard', to: DASHBOARD_HOME_ROUTE } },
};

export const QUOTE_BALANCE: Partial<Record<BalanceStatus, { label: string; note: string }>> = {
  PENDING: { label: 'Remaining balance', note: 'We’re charging the card you used for your deposit.' },
  PAID: { label: 'Balance paid', note: 'Paid in full. We charged the card you used for your deposit.' },
  FAILED: { label: 'Balance due', note: 'Your card didn’t go through. Contact us to pay the balance.' },
  REFUNDED: { label: 'Balance refunded', note: 'We’ve refunded your balance.' },
};

export const ACCEPT_COPY = {
  title: 'Accept this quote?',
  body: `You accept by paying a ${DEPOSIT} deposit, which counts toward your total. Once it goes through, your visit is confirmed. Once all the work in your quote is complete, we’ll charge the remaining balance to the same card.`,
  visit: 'Your visit',
  price: 'Your total',
  deposit: `Deposit due now (${DEPOSIT})`,
  remaining: 'Remaining balance',
  cancel: 'Not yet',
  confirm: 'Pay deposit',
  accepting: 'Opening payment…',
};

export const DECLINE_COPY = {
  title: 'Decline this quote?',
  body: 'Your visit will be cancelled, and its time will open up to someone else.',
  reasons: 'What made you decide? (optional)',
  otherLabel: 'Your reason',
  otherPlaceholder: 'Tell us the reason…',
  tooExpensive: 'Before you go: a smaller job can cost less.',
  tooExpensiveLink: 'Ask us about it',
  keep: 'Keep my quote',
  confirm: 'Decline quote',
  declining: 'Declining…',
};

export const DEPOSIT_PAID_TOAST = { id: 'deposit-paid', title: 'Deposit paid.', description: 'Your visit is confirmed.' };
export const DECLINED_TOAST = { title: 'Quote declined.', description: 'Your visit is cancelled. You’re welcome back any time.' };

export const DECLINE_REASONS: { value: DeclineReason; label: string }[] = [
  { value: 'TOO_EXPENSIVE', label: 'The price is too high' },
  { value: 'TIME_DOES_NOT_WORK', label: 'The time no longer works' },
  { value: 'CHANGED_MIND', label: 'I changed my mind' },
  { value: 'OTHER', label: 'Something else' },
];

export const QUOTE_ERRORS = {
  notFound: { title: 'There’s no quote here yet.', body: 'If you just requested a visit, we’re still looking over your photos, and we’ll email you when your quote is ready. Came from that email? Check that you’re signed in with the address we sent it to.', back: 'Back to your dashboard' },
  failed: { title: 'We couldn’t load your quote.', body: 'Something went wrong on the way. Please try again in a moment.', retry: 'Try again' },
  closed: 'This quote can no longer be answered. Contact us and we’ll sort it out.',
  answer: 'That didn’t go through. Please try again in a moment.',
};

// Keeps photos from reloading each time the tab is opened again. Their links work for an hour.
export const QUOTE_STALE_MS = 5 * 60 * 1000;
export const PAYMENT_POLL_MS = 2000;
export const PAYMENT_PARAM = { name: 'payment', success: 'success' };
// Longer prices are set smaller, so they fit.
export const LONG_PRICE_LENGTH = 7;

// The small capitals above each part of the quote.
export const QUOTE_EYEBROW = 'text-[12px] font-medium tracking-[0.2em] text-[#5F594F] uppercase';

export const QUOTE_MOTION = { steps: 60, stepGap: 140, title: 80, titleGap: 90, panel: 300, visit: 380, note: 460, rooms: 540 };
