export const DASHBOARD_HOME_ROUTE = '/dashboard';
export const BOOK_VISIT_ROUTE = '/book';
export const SIGNIN_ROUTE = '/signin';
export const LOGOUT_ENDPOINT = '/api/auth/logout';

export const dashboardNavLinks = [
  { label: 'Overview', to: DASHBOARD_HOME_ROUTE, description: 'Your home at a glance' },
  { label: 'Visits', to: '/dashboard/visits', description: 'Upcoming and past visits' },
  { label: 'Billing', to: '/dashboard/billing', description: 'Invoices and payment methods' },
  { label: 'Settings', to: '/dashboard/settings', description: 'Profile, address, preferences' },
];

export const BOOK_VISIT_LINK = { label: 'Book a visit', to: BOOK_VISIT_ROUTE, description: 'Schedule your next organizing visit' };

export const accountMenuLinks = dashboardNavLinks.filter((link) => 
  link.label === 'Billing' || link.label === 'Settings');

// Scrolled past this (px), the bar turns to frosted glass.
export const HEADER_GLASS_AFTER = 8;
// Scrolling down past this (px) slides the bar away; any scroll up brings it back.
export const HEADER_HIDE_AFTER = 120;

// Greeting by local hour: first entry whose `until` is above the current hour wins.
export const GREETINGS = [
  { until: 5, text: 'Good evening' },
  { until: 12, text: 'Good morning' },
  { until: 18, text: 'Good afternoon' },
  { until: 24, text: 'Good evening' },
];
