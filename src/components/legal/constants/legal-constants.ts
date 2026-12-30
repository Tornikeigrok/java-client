export type LegalBlock = string | string[];
export type LegalSection = { id: string; title: string; body: LegalBlock[] };
export type LegalDocument = {
  path: string;
  meta: { title: string; description: string };
  title: string;
  accent: string;
  intro: string;
  summary: string[];
  sections: LegalSection[];
};

export const LEGAL_EMAIL = 'dwellody.support@gmail.com';
export const LEGAL_UPDATED = 'December, 2026';

export const LEGAL_FOCUS = 'rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6E4F]';

export const LEGAL_COPY = {
  updated: 'Last updated',
  summary: 'The short version',
  contents: 'On this page',
  legalNav: 'Legal',
  book: 'Book a visit',
  bookTo: '/signin',
  question: 'Something unclear?',
  answer: 'Write to us and a person will reply.',
  contact: 'Contact us',
};
