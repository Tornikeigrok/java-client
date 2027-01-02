import type { FAQS, FAQ_HEADING } from '@/components/landing/constants/landing-body-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import type { PageMeta } from '@/constants/page-meta';
import { SITE_URL } from '@/constants/site';

type Heading = { title: string; accent: string };
type PageLink = { label: string; to: string };

export type ServiceContent = {
  name: string;
  route: string;
  meta: PageMeta;
  hero: Heading & { eyebrow: string; body: string };
  cta: PageLink;
  contact: PageLink;
  placesHeading: Heading;
  places: { name: string; body: string; spaces: string[] }[];
  stepsHeading: Heading;
  steps: { title: string; body: string }[];
  limits: { title: string; body: string; items: string[] };
  faqHeading: typeof FAQ_HEADING;
  faqs: typeof FAQS;
  closing: Heading & { body: string; home: PageLink };
};

export const RELATED_SERVICES_TITLE = 'More we organize';

export const serviceUrl = (route: string) => `${SITE_URL}${route}`;

export const serviceSchema = ({ name, route, meta }: Pick<ServiceContent, 'name' | 'route' | 'meta'>) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType: name,
    description: meta.description,
    url: serviceUrl(route),
    areaServed: ['North Bethesda', 'Bethesda', 'Rockville', 'Chevy Chase'].map((place) => ({ '@type': 'Place', name: `${place}, MD` })),
    provider: { '@type': 'Organization', name: BRAND_NAME, url: SITE_URL },
  });
