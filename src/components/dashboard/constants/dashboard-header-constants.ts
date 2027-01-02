import type { VisitorService } from '@/components/contact/constants/contact-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const DASHBOARD_META = { title: `Dashboard · ${BRAND_NAME}` };

export const DASHBOARD_HOME_ROUTE = '/dashboard';
export const VISITS_ROUTE = '/dashboard/visits';
export const QUOTES_ROUTE = '/dashboard/quotes';
export const CONTACT_ROUTE = '/contact';
export const quoteRoute = (service: VisitorService) => `${CONTACT_ROUTE}?service=${encodeURIComponent(service)}`;
export const DASHBOARD_CONTACT_ROUTE = '/dashboard/contact';
export const BOOK_VISIT_ROUTE = '/dashboard/room-selection';
export const PHOTOS_ROUTE = '/dashboard/upload-pictures';
export const BOOKING_ROUTES = [BOOK_VISIT_ROUTE, PHOTOS_ROUTE];
// Sections of the dashboard home. The ids are the part after the #.
export const CALENDAR_ID = 'calendar';
export const VISITS_ID = 'visits';

export const SIGNIN_ROUTE = '/signin';
export const LOGOUT_ENDPOINT = '/api/auth/logout';

export const dashboardNavLinks = [
  { label: 'Overview', to: DASHBOARD_HOME_ROUTE, description: 'Your visits at a glance' },
  { label: 'Visits', to: VISITS_ROUTE, description: 'Upcoming and past visits' },
  { label: 'Settings', to: '/dashboard/settings', description: 'Profile, address, billing' },
  { label: 'Contact', to: DASHBOARD_CONTACT_ROUTE, description: 'Send us a message' },
];

export const BOOK_VISIT_LINK = { label: 'Book a visit', to: BOOK_VISIT_ROUTE, description: 'Schedule your next organizing visit' };

export const NEXT_VISIT_COPY = { label: 'Next visit', today: 'Today', none: 'Find a day' };

export const accountMenuLinks = dashboardNavLinks.filter((link) => link.label === 'Settings');

// Scrolled past this (px), the bar turns to frosted glass.
export const HEADER_GLASS_AFTER = 8;

// Greeting by local hour: first entry whose `until` is above the current hour wins.
export const GREETINGS = [
  { until: 5, text: 'Good evening' },
  { until: 12, text: 'Good morning' },
  { until: 18, text: 'Good afternoon' },
  { until: 24, text: 'Good evening' },
];
