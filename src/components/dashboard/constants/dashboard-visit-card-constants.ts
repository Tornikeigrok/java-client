import { CALENDAR_ID, DASHBOARD_HOME_ROUTE } from './dashboard-header-constants';

export const VISIT_CARD_COPY = {
  next: 'Your next visit',
  today: 'Today',
  tomorrow: 'Tomorrow',
  view: 'View visit',
  quote: 'See your quote',
  loading: 'Getting your next visit…',
  none: {
    eyebrow: 'Nothing planned yet',
    title: 'Which room is first?',
    body: 'Pick an open day, show us the rooms, and we’ll take it from there.',
    link: { label: 'Find a day', to: `${DASHBOARD_HOME_ROUTE}#${CALENDAR_ID}` },
  },
};
