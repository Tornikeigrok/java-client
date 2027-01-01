import { BRAND_NAME } from '../components/landing/constants/landing-header-constants.ts';
import { DEPOSIT } from './deposit.ts';
import { SERVICE_AREA } from './service-area.ts';

export type PageMeta = { title: string; description: string };

export const HOME_TITLE = `Home Organizer in North Bethesda & Bethesda, MD | ${BRAND_NAME}`;

export const PAGE_META = {
  'closet-organizing': {
    title: `Closet Organizer in North Bethesda, MD | ${BRAND_NAME}`,
    description: `Professional closet organizing in ${SERVICE_AREA}, MD. Clothes, shoes and drawers sorted with you. Free quote within 48 hours.`,
  },
  'kitchen-pantry-organizing': {
    title: `Kitchen & Pantry Organizer in North Bethesda, MD | ${BRAND_NAME}`,
    description: `Kitchen and pantry organizing in ${SERVICE_AREA}, MD. Cabinets and shelves set up for how you cook. Free quote within 48 hours.`,
  },
  'garage-basement-organizing': {
    title: `Garage & Basement Organizer in North Bethesda, MD | ${BRAND_NAME}`,
    description: `Garage, basement and attic organizing in ${SERVICE_AREA}, MD. Tools and gear sorted and labeled. Free quote within 48 hours.`,
  },
  'whole-home-organizing': {
    title: `Home Decluttering & Organizing in Bethesda, MD | ${BRAND_NAME}`,
    description: `Whole home organizing and decluttering in ${SERVICE_AREA}, MD. One plan for every room. Free quote within 48 hours.`,
  },
  'workplace-organizing': {
    title: `Workplace Organizer in North Bethesda, MD | ${BRAND_NAME}`,
    description: `Workplace organizing for offices, clinics, shops and schools in ${SERVICE_AREA}, MD. Send photos for a free quote within 48 hours.`,
  },
  contact: {
    title: `Contact Us | ${BRAND_NAME} Home & Workplace Organizing`,
    description: `Ask ${BRAND_NAME} about home or workplace organizing in ${SERVICE_AREA}, MD. Share a few details and get a reply from a real person.`,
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
