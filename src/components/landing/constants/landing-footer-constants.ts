// Copy + links for the landing footer.
import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';
import { SERVICE_AREA } from '@/constants/service-area';
import { SERVICE_LINKS } from '@/constants/services';
import { CONTACT_LABEL, navLinks } from './landing-header-constants';

export const FOOTER_TAGLINE = `Home and workplace organizing in ${SERVICE_AREA}, by the same organizer every visit.`;

export const FOOTER_COLUMNS = [
  { title: 'Explore', links: [...navLinks, { label: 'Reviews', href: '#reviews' }] },
  { title: 'Services', links: SERVICE_LINKS },
  { title: 'Contact', links: [{ label: CONTACT_LABEL, href: CONTACT_ROUTE }] },
] satisfies { title: string; links: { label: string; href: string }[] }[];

export const FOOTER_LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

export const FOOTER_BACK_TO_TOP = 'Back to top';
