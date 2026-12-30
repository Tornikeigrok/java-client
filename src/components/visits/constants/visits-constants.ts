import { LATE_CANCELLATION_FEE } from '@/constants/cancellation';
import { DEPOSIT } from '@/constants/deposit';
import { CALENDAR_ID, DASHBOARD_HOME_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const VISITS_META = {
  title: `Visits · ${BRAND_NAME}`,
  description: `Your upcoming and past ${BRAND_NAME} visits.`,
};

export const VISITS_HEADING = {
  title: 'Your',
  accent: 'visits.',
  body: 'Requests, quotes and appointments, all in one place.',
};

export const BOOK_LINK = { label: 'Schedule a visit', to: { pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID } };

export const VISIT_PARAM = 'visit';

export const INDEX_COPY = {
  label: 'Your visits',
  upcoming: { title: 'Upcoming', empty: 'Nothing booked right now.' },
  past: { title: 'Past visits', empty: 'None yet.' },
};

export const DETAILS_COPY = {
  eyebrow: (next: boolean, days: number) =>
    `${next ? 'Your next visit' : 'Upcoming visit'}, ${days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`}`,
  arrival: 'Arrival',
  rooms: 'Spaces to organize',
  address: 'Address',
  note: 'Your note',
  progress: 'Progress',
  photoAlt: (room: string, number: number) => `${room}, photo ${number}`,
};

export const VISIT_STEPS = {
  REQUESTED: { titles: ['Request sent', 'Waiting for quote', 'Visit confirmed'], body: 'Our team is looking over your photos. Your time is held.' },
  QUOTED: { titles: ['Request sent', 'Quote ready', 'Visit confirmed'], body: `See your price, then accept it with a ${DEPOSIT} deposit or decline.` },
  EXPIRED: { titles: ['Request sent', 'Quote expired', 'Visit confirmed'], body: 'It wasn’t answered in time. If you’d still like the visit, contact us.' },
  CONFIRMED: { titles: ['Request sent', 'Quote accepted', 'Visit confirmed'], body: 'Your deposit is paid, and the time is yours. No need to tidy before we arrive.' },
};

export const EMPTY_COPY = {
  eyebrow: 'Nothing planned yet',
  title: 'Which room is first?',
  body: 'Pick an open day, show us the rooms, and we’ll take it from there.',
};

export const BOOKINGS_ENDPOINT = '/api/bookings';
export const FREE_CHANGE_NOTICE_MS = 24 * 60 * 60 * 1000;

export const RESCHEDULE_COPY = {
  open: 'Reschedule',
  title: 'Pick a new time',
  body: (current: string) => `Your visit is ${current}. It keeps that time until you confirm a new one.`,
  late: 'Your visit is less than 24 hours away, so it can’t be rescheduled. You can still cancel it, but a late cancellation fee applies.',
  left: (count: number) => `You can move it ${count === 1 ? 'one more time' : `${count} more times`}.`,
  limitTitle: 'Need to move it again?',
  limit: 'You’ve already moved this visit as many times as you can online. Contact us, and we’ll help you find another time.',
  contact: 'Contact us',
  contactAbout: (current: string) => `Moving my visit on ${current}`,
  confirm: (time: string) => `Move to ${time}`,
  pending: 'Moving your visit…',
};

export const CANCEL_COPY = {
  open: 'Cancel visit',
  title: 'Cancel this visit?',
  body: (current: string) => `Your visit on ${current} will be cancelled, and its time will open up to someone else.`,
  free: 'You’re cancelling more than 24 hours ahead, so we’ll refund your deposit in full.',
  late: `Your visit is less than 24 hours away. We’ll keep up to ${LATE_CANCELLATION_FEE} of your deposit as a late cancellation fee, and refund anything left.`,
  unpaid: 'You haven’t paid anything for this visit, so cancelling is free.',
  keep: 'Keep my visit',
  confirm: 'Cancel visit',
  pending: 'Cancelling…',
};

export const CHANGE_ERROR = 'Something went wrong on the way. Please try again in a moment.';

export const RESCHEDULED_TOAST = { title: 'Visit rescheduled.', description: (when: string) => `See you ${when}.` };
export const CANCELLED_TOAST = {
  title: 'Visit cancelled.',
  none: 'You’re welcome back any time.',
  refund: (refund: string) => `We’re refunding your ${refund} deposit.`,
  fee: (fee: string) => `Your deposit covered the ${fee} late cancellation fee.`,
  partial: (fee: string, refund: string) => `We kept a ${fee} late cancellation fee, and we’re refunding ${refund}.`,
};

export const QUOTE_LINK_LABEL = 'See quote';

export const VISITS_MOTION = { title: 0, titleGap: 90, index: 180, details: 120, arrival: 250, steps: 350, stepGap: 120, rooms: 300 };
