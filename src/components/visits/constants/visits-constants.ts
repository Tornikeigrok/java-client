import { CALENDAR_ID, DASHBOARD_HOME_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const VISITS_META = {
  title: `Visits · ${BRAND_NAME}`,
  description: `Your upcoming and past ${BRAND_NAME} visits.`,
};

export const VISITS_HEADING = {
  title: 'Your visits,',
  accent: 'start to finish.',
  body: 'After you request a visit, our team looks over your photos and prepares your quote. You’ll find it here in your dashboard, and once you accept it, your visit is confirmed.',
};

export const UPCOMING_COPY = {
  title: 'Upcoming',
  body: 'Booked, or waiting on a quote.',
  next: 'Next visit',
  rooms: 'Rooms',
  progress: 'Progress',
  steps: {
    REQUESTED: [
      { title: 'Request sent', body: 'We have your photos, and your time is held.' },
      { title: 'Waiting for quote', body: 'Our team is looking over your photos.' },
      { title: 'Visit confirmed', body: 'As soon as you accept your quote.' },
    ],
    QUOTED: [
      { title: 'Request sent', body: 'We have your photos, and your time is held.' },
      { title: 'Quote ready', body: 'See your price, then accept or decline.' },
      { title: 'Visit confirmed', body: 'As soon as you accept your quote.' },
    ],
    EXPIRED: [
      { title: 'Request sent', body: 'We have your photos.' },
      { title: 'Quote expired', body: 'It wasn’t answered in time. If you’d still like the visit, contact us.' },
      { title: 'Visit confirmed', body: 'Needs a new quote first.' },
    ],
    CONFIRMED: [
      { title: 'Request sent', body: 'We have your photos.' },
      { title: 'Quote accepted', body: 'Nothing left to decide.' },
      { title: 'Visit confirmed', body: 'The time is yours. No need to tidy before we arrive.' },
    ],
  },
  book: { label: 'Find a day', to: { pathname: DASHBOARD_HOME_ROUTE, hash: CALENDAR_ID } },
  empty: { title: 'Nothing booked yet.', body: 'Pick a day on the calendar, and your visit will show up here.' },
};

export const QUOTE_LINK_LABEL = 'See quote';

export const ROOMS_BEFORE_SCROLL = 3;

export const PAST_COPY = {
  title: 'Past',
  body: 'Earlier and cancelled visits.',
  empty: { title: 'No past visits yet.', body: 'Once a visit is done, you’ll find it here.' },
};

export const VISITS_MOTION = { title: 80, titleGap: 90, upcoming: 260, past: 420, steps: 600, stepGap: 140 };
