import { BRAND_NAME } from '../components/landing/constants/landing-header-constants.ts';
import { DEPOSIT } from './deposit.ts';
import { SERVICE_AREA } from './service-area.ts';

export type PageMeta = { title: string; description: string };

export const HOME_TITLE = `Home Organizer in North Bethesda & Bethesda, MD | ${BRAND_NAME}`;

export const PAGE_META = {
  'workplace-organizing': {
    title: `Workplace Organizer in North Bethesda, MD | ${BRAND_NAME}`,
    description: `Workplace organizing for offices, clinics, shops and schools in ${SERVICE_AREA}, MD. Send photos for a free quote within 48 hours.`,
  },
  contact: {
    title: `Contact Us | ${BRAND_NAME} Home & Workplace Organizing`,
    description: `Ask ${BRAND_NAME} about home or workplace organizing in ${SERVICE_AREA}, MD. Send a message and get a reply by email.`,
  },
  terms: {
    title: `Terms of Service | ${BRAND_NAME}`,
    description: `The terms for booking a home or workplace organizing visit with ${BRAND_NAME}: prices, quotes, the ${DEPOSIT} deposit, cancellations and your belongings.`,
  },
  privacy: {
    title: `Privacy Policy | ${BRAND_NAME}`,
    description: `What ${BRAND_NAME} collects when you book a home or workplace organizing visit, how we use your details and room photos, and the choices you have.`,
  },
} satisfies Record<string, PageMeta>;
