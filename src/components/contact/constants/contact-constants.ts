import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const CONTACT_ENDPOINT = '/api/contact';
export const MAX_CONTACT_MESSAGE_LENGTH = 1900;

export const CONTACT_META = {
  title: `Contact · ${BRAND_NAME}`,
  description: `Send ${BRAND_NAME} a message and get a reply by email.`,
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
