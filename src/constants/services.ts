import { WORKPLACE_ROUTE } from '@/components/landing/constants/landing-workplaces-constants';

export const HOME_SERVICE_SLUGS = ['closet-organizing', 'kitchen-pantry-organizing', 'garage-basement-organizing', 'whole-home-organizing'] as const;
export type HomeServiceSlug = (typeof HOME_SERVICE_SLUGS)[number];

export const homeServiceRoute = (slug: HomeServiceSlug) => `/${slug}`;

export const CLOSET_STARTING_PRICE = '$150';
export const KITCHEN_STARTING_PRICE = '$189';

export const SERVICE_LINKS = [
  { label: 'Closet organizing', href: homeServiceRoute('closet-organizing') },
  { label: 'Kitchen & pantry', href: homeServiceRoute('kitchen-pantry-organizing') },
  { label: 'Garage & basement', href: homeServiceRoute('garage-basement-organizing') },
  { label: 'Whole home', href: homeServiceRoute('whole-home-organizing') },
  { label: 'Workplace organizing', href: WORKPLACE_ROUTE },
];
