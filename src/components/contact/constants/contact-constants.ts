import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { PAGE_META } from '@/constants/page-meta';
import { SERVICE_AREA } from '@/constants/service-area';

export const CONTACT_ENDPOINT = '/api/contact';
export const MAX_CONTACT_MESSAGE_LENGTH = 1900;
export const MAX_VISITOR_MESSAGE_LENGTH = 1500;

export const CONTACT_META = PAGE_META.contact;
export const DASHBOARD_CONTACT_META = {
  title: `Contact · ${BRAND_NAME}`,
  description: `Send ${BRAND_NAME} a question about a visit, a quote or a larger project.`,
};

export const CONTACT_COPY = {
  title: 'Drop us',
  accent: 'a line.',
  body: 'A question about a visit, a quote or a larger project? A real person reads every message and replies by email.',
  to: 'To',
  from: 'From',
  about: 'About',
  fromLabel: 'your email',
  replyHint: 'We’ll reply here',
  message: 'Message',
  placeholder: 'How can we help?',
  submit: 'Send message',
  sending: 'Sending…',
};

export type SpaceZone = 'closet' | 'kitchen' | 'garage' | 'home' | 'workplace' | 'other';

export const OTHER_SERVICE = 'Something else';

export const VISITOR_SERVICES = [
  { label: 'Closet', zone: 'closet' },
  { label: 'Kitchen & pantry', zone: 'kitchen' },
  { label: 'Garage & basement', zone: 'garage' },
  { label: 'Whole home', zone: 'home' },
  { label: 'Workplace', zone: 'workplace' },
  { label: OTHER_SERVICE, zone: 'other' },
] as const satisfies { label: string; zone: SpaceZone }[];

export type VisitorService = (typeof VISITOR_SERVICES)[number]['label'];

export const VISITOR_COPY = {
  eyebrow: 'Contact us',
  title: 'Where should',
  accent: 'we start?',
  body: 'Tell us which space is on your mind and what you’d like to change. A real person reads every message and replies.',
  area: `Serving ${SERVICE_AREA}, Maryland`,
  name: 'Full name',
  email: 'Email',
  zip: 'ZIP code',
  phone: 'Phone',
  optional: '(optional)',
  service: 'Help with',
  serviceLegend: 'What can we help with?',
  other: 'Tell us what you need',
  message: 'Your message',
  placeholder: 'What’s the space like now, and how should it work?',
  submit: 'Send message',
  sending: 'Sending…',
};

export const VISITOR_BOOKING = {
  title: 'Rather not wait for a reply?',
  body: 'Skip the back and forth. Sign in, choose an open day and time, and get your free quote within 48 hours.',
};

export const CONTACT_SENT_COPY = {
  title: 'Thank you.',
  accent: 'It’s on its way.',
  body: 'We’ll read your message and reply to',
  again: 'Write another message',
};

export const CONTACT_ERRORS = {
  network: 'We couldn’t reach the server. Check your connection and try again.',
  tooMany: 'You’ve sent a few messages already. Please try again in an hour.',
  generic: 'Your message didn’t go through. Please try again in a moment.',
};
