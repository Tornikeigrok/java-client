import { WORKPLACES_CONTACT, WORKPLACES_CTA, WORKPLACE_ROUTE } from '@/components/landing/constants/landing-workplaces-constants';
import { serviceUrl, type ServiceContent } from '@/components/services/constants/service-page-constants';
import { DEPOSIT } from '@/constants/deposit';
import { PAGE_META } from '@/constants/page-meta';
import { HOME_BASE, SERVICE_AREA } from '@/constants/service-area';

export const WORKPLACE_META = PAGE_META['workplace-organizing'];
export const WORKPLACE_URL = serviceUrl(WORKPLACE_ROUTE);

export const WORKPLACE_HERO = {
  eyebrow: `${HOME_BASE} & Rockville, MD`,
  title: 'Workplace organizing,',
  accent: 'made practical.',
  body: `Our workplace organizing services cover offices, clinics, shops, studios and schools in ${SERVICE_AREA}. Supplies, files and shared rooms each get a clear place, so your team can find what they need and put it back.`,
};

export const WORKPLACE_PLACES_HEADING = { title: 'Set up for', accent: 'how you work.' };
export const WORKPLACE_PLACES = [
  {
    name: 'Offices',
    body: 'Desks, cabinets and shared rooms arranged around the people who use them every day.',
    spaces: ['Workstations and private offices', 'Meeting and break rooms', 'File rooms and supply cabinets'],
  },
  {
    name: 'Clinics & hospitals',
    body: 'Non-clinical spaces only, so staff spend less time looking for everyday supplies.',
    spaces: ['Reception and waiting areas', 'Staff rooms and offices', 'General supply rooms'],
  },
  {
    name: 'Shops & showrooms',
    body: 'Stock grouped and labeled, so it’s quicker to find an item and see what’s running low.',
    spaces: ['Stockrooms and back-stock', 'Displays and shelving', 'Checkout counters'],
  },
  {
    name: 'Schools & studios',
    body: 'Shared materials stored where people can reach them, with labels that show where they go back.',
    spaces: ['Classrooms and studios', 'Materials and equipment storage', 'Staff rooms'],
  },
];

export const WORKPLACE_STEPS_HEADING = { title: 'From photos', accent: 'to finished.' };
export const WORKPLACE_STEPS = [
  { title: 'Show us the space', body: 'Choose Workplace when you book, pick your spaces and a time, and send a few photos.' },
  { title: 'Get a clear quote', body: `We aim to reply within 48 hours. If the price suits you, a ${DEPOSIT} deposit confirms your visit and counts toward your total.` },
  { title: 'We organize it with you', body: 'Your organizer learns how your team uses the space, then sorts, groups and labels. Nothing leaves without your OK.' },
];

export const WORKPLACE_LIMITS = {
  title: 'What we leave alone',
  body: 'Some things should stay with your team or a specialist.',
  items: [
    'Treatment areas, patient records, medication and medical waste',
    'Reading, sorting or destroying confidential files',
    'Repairs, assembly and mounting things to walls',
    'Lifting heavy furniture, and hauling items away',
  ],
};

export const WORKPLACE_FAQ_HEADING = {
  eyebrow: 'Questions',
  title: 'Before we',
  accent: 'visit.',
  aside: 'What offices and other workplaces ask before booking an organizer.',
};
export const WORKPLACE_FAQS = [
  { q: 'How much does workplace organizing cost?', a: 'It depends on which spaces you want organized, how full they are and how long the work will take. Send photos and we’ll reply with a free quote, so you see the price before you decide.' },
  { q: 'Do you organize medical offices and hospitals?', a: 'Yes, in non-clinical spaces such as reception, break rooms, offices and general supply rooms. We don’t work in treatment areas or handle patient records, medication or medical waste.' },
  { q: 'Can you organize a file room with confidential files?', a: 'We can organize the shelves and closed boxes that hold them. We don’t read, sort or destroy the files themselves.' },
  { q: 'Does someone from our team need to be there?', a: 'For the first visit, yes. Please have someone there who can make decisions about what stays and where things go.' },
  { q: 'Can you organize a whole department?', a: 'Yes. For whole departments or many rooms, contact us first and we’ll put together a plan for your space.' },
  { q: 'Which areas do you serve?', a: `Mainly ${SERVICE_AREA}, Maryland. If your workplace is nearby, contact us and we’ll tell you if we can come to you.` },
];

export const WORKPLACE_CLOSING = {
  title: 'Your workplace,',
  accent: 'in order.',
  body: 'Send a few photos and see your price first.',
  home: { label: 'Looking for home organizing?', to: '/' },
};

export const WORKPLACE_CONTENT: ServiceContent = {
  name: 'Workplace organizing',
  route: WORKPLACE_ROUTE,
  meta: WORKPLACE_META,
  hero: WORKPLACE_HERO,
  cta: WORKPLACES_CTA,
  contact: WORKPLACES_CONTACT,
  placesHeading: WORKPLACE_PLACES_HEADING,
  places: WORKPLACE_PLACES,
  stepsHeading: WORKPLACE_STEPS_HEADING,
  steps: WORKPLACE_STEPS,
  limits: WORKPLACE_LIMITS,
  faqHeading: WORKPLACE_FAQ_HEADING,
  faqs: WORKPLACE_FAQS,
  closing: WORKPLACE_CLOSING,
};
