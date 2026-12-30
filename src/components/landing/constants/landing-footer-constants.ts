// Copy + links for the landing footer.
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { navLinks } from './landing-header-constants';

export const FOOTER_TAGLINE = 'Home organizing for the rooms you live in, and workplace organizing for the ones you work in.';

export const FOOTER_COLUMNS = [
  { title: 'Explore', links: navLinks.map(({ label, href }) => ({ label, href })) },
  { title: 'Contact', links: [{ label: 'Contact us', href: CONTACT_ROUTE }] },
] satisfies { title: string; links: { label: string; href: string }[] }[];

export const FOOTER_LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

export const FOOTER_BACK_TO_TOP = 'Back to top';
