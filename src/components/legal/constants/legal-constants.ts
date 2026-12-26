import { QUOTE_CONTACT_EMAIL } from '@/components/quotes/constants/quotes-constants';

export type LegalBlock = string | string[];
export type LegalSection = { id: string; title: string; body: LegalBlock[] };
export type LegalDocument = {
  meta: { title: string; description: string };
  title: string;
  accent: string;
  intro: string;
  summary: string[];
  sections: LegalSection[];
};

export const LEGAL_COMPANY = '[Legal company name]';
export const LEGAL_EMAIL = QUOTE_CONTACT_EMAIL;
export const LEGAL_UPDATED = '[Month day, year]';

export const LEGAL_COPY = {
  updated: 'Last updated',
  summary: 'The short version',
  contents: 'On this page',
  legalNav: 'Legal',
  book: 'Book a visit',
  bookTo: '/signin',
  question: 'Something unclear?',
  answer: 'Write to us and a person will reply.',
};
