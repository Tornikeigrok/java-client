export const DASHBOARD_HOME_ROUTE = '/dashboard';
export const BOOK_VISIT_ROUTE = '/book';
export const SIGNIN_ROUTE = '/signin';
export const LOGOUT_ENDPOINT = '/api/auth/logout';

export const dashboardNavLinks = [
  { label: 'Overview', to: DASHBOARD_HOME_ROUTE, description: 'Your home at a glance' },
  { label: 'Visits', to: '/dashboard/visits', description: 'Upcoming and past cleanings' },
  { label: 'Billing', to: '/dashboard/billing', description: 'Invoices and payment methods' },
  { label: 'Settings', to: '/dashboard/settings', description: 'Profile, address, preferences' },
];

// Greeting by local hour: first entry whose `until` is above the current hour wins.
export const GREETINGS = [
  { until: 5, text: 'Good evening' },
  { until: 12, text: 'Good morning' },
  { until: 18, text: 'Good afternoon' },
  { until: 24, text: 'Good evening' },
];

// Delay (ms) between each mobile menu item's entrance.
export const DASHBOARD_MENU_STAGGER_MS = 40;
