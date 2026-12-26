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

export const QUOTE_LINK_LABEL = 'See quote';

export const VISITS_MOTION = { title: 0, titleGap: 90, index: 180, details: 120, arrival: 250, steps: 350, stepGap: 120, rooms: 300 };
