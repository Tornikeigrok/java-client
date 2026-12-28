import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';

export const AVAILABILITY_ENDPOINT = '/api/visits/availability';
export const VERIFY_EMAIL_ROUTE = '/dashboard/settings';

export const CALENDAR_COPY = {
  title: 'Find a day',
  accent: 'that suits you.',
  legend: 'Open times',
  legendVisit: 'Your visit',
  next: 'Next opening',
  chosen: 'Your day',
  pickTime: 'Pick a time to continue.',
  book: 'Book',
  verify: 'Verify email to book',
  address: 'Add address to book',
  requests: `See your ${MAX_OPEN_REQUESTS} requests`,
  requestsNote: `You have ${MAX_OPEN_REQUESTS} requests waiting. Once you accept or cancel one, you can book another.`,
  loading: 'Looking for open days…',
  empty: { title: 'Nothing open right now.', body: 'Every visit is taken for the moment. Check back soon.' },
  error: { title: 'We couldn’t load the open days.', body: 'Something went wrong on the way. Please try again in a moment.', retry: 'Try again' },
};

export const MAX_DAY_DOTS = 4;

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// A slot belongs to the first part of the day whose `until` (hour) is after it starts.
export const DAY_PARTS = [
  { name: 'Morning', until: 12 },
  { name: 'Afternoon', until: 17 },
  { name: 'Evening', until: 24 },
];
