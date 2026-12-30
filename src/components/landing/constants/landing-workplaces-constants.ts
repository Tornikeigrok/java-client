import { CONTACT_ROUTE } from '@/components/dashboard/constants/dashboard-header-constants';

export const WORKPLACE_ROUTE = '/workplace-organizing';

export const WORKPLACES_HEADING = {
  eyebrow: 'Office & workplace organizing',
  title: 'We organize',
  accent: 'workplaces, too.',
  body: 'The same careful work, for the places people work in. Supplies are easy to find, shared rooms stay usable, and everyone knows where things go.',
};

export const WORKPLACES_DIRECTORY_LABEL = 'Workplaces we organize';
export const WORKPLACES = [
  { name: 'Offices', spaces: 'Workstations, meeting rooms, file rooms and break rooms' },
  { name: 'Clinics & hospitals', spaces: 'Reception, staff rooms, offices and general supply rooms' },
  { name: 'Shops & showrooms', spaces: 'Stockrooms, displays and checkout counters' },
  { name: 'Schools & studios', spaces: 'Classrooms, materials, storage and staff rooms' },
];

export const WORKPLACES_NOTE = 'In healthcare, we work in non-clinical spaces only.';
export const WORKPLACES_CTA = { label: 'Get a workplace quote', to: '/signin' };
export const WORKPLACES_CONTACT = { label: 'Discuss a larger project', to: CONTACT_ROUTE };
export const WORKPLACES_MORE = { label: 'More about workplace organizing', to: WORKPLACE_ROUTE };
