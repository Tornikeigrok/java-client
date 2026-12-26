// Copy + links for the landing footer.
import { QUOTE_CONTACT_EMAIL } from '@/components/quotes/constants/quotes-constants';
import { navLinks } from './landing-header-constants';

export const FOOTER_TAGLINE = 'Home organizing for the rooms you live in, by the same organizer every visit.';

export const FOOTER_COLUMNS = [
  { title: 'Explore', links: navLinks.map(({ label, href }) => ({ label, href })) },
  { title: 'Contact', links: [{ label: QUOTE_CONTACT_EMAIL, href: `mailto:${QUOTE_CONTACT_EMAIL}` }] },
] satisfies { title: string; links: { label: string; href: string }[] }[];

export const FOOTER_LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

export const FOOTER_BACK_TO_TOP = 'Back to top';
