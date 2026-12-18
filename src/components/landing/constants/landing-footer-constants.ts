// Copy + links for the landing footer. Bracketed values are placeholders to replace with real details.
import { navLinks } from './landing-header-constants';

export const FOOTER_TAGLINE = 'Cleaning and organizing for the rooms you live in, by the same crew every visit.';

export const FOOTER_COLUMNS = [
  { title: 'Explore', links: navLinks.map(({ label, href }) => ({ label, href })) },
  {
    title: 'Services',
    links: [
      { label: 'Cleaning', href: '#services' },
      { label: 'Organizing', href: '#services' },
      { label: 'Move-in / out', href: '#services' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: '[hello@tidyhaus.com]', href: 'mailto:[hello@tidyhaus.com]' },
      { label: '[(555) 123-4567]', href: 'tel:[5551234567]' },
      { label: '[Mon–Sat · 8am–6pm]', href: null },
    ],
  },
] satisfies { title: string; links: { label: string; href: string | null }[] }[];

export const FOOTER_LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
];

export const FOOTER_SERVICE_AREA = 'Serving [City] & nearby';
