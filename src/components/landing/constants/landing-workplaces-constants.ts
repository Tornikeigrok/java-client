import { CONTACT_ROUTE, quoteRoute } from '@/components/dashboard/constants/dashboard-header-constants';
import type { WorkplaceIconName } from '../utils/workplace-icons';

export const WORKPLACE_ROUTE = '/workplace-organizing';

export const WORKPLACES_HEADING = {
  eyebrow: 'Office & workplace organizing',
  title: 'We organize',
  accent: 'workplaces, too.',
  body: 'Shared supplies, files and equipment each get a clear place, so everyone on your team knows where things go.',
};

export const WORKPLACES_DIRECTORY_LABEL = 'Workplaces we organize';
type Space = { icon: WorkplaceIconName; name: string; covers: string };

export const WORKPLACES_AND_MORE = 'And more:';

export const WORKPLACES: { name: string; more: string; spaces: Space[] }[] = [
  {
    name: 'Offices',
    more: 'private offices, supply rooms, mail rooms, or any other space your team uses.',
    spaces: [
      { icon: 'desk', name: 'Workstations', covers: 'Desks, drawers and cables' },
      { icon: 'meeting', name: 'Meeting rooms', covers: 'Cabinets, equipment and supplies' },
      { icon: 'cabinet', name: 'File rooms', covers: 'Shelves, boxes and binders' },
      { icon: 'cup', name: 'Break rooms', covers: 'Kitchens, cabinets and counters' },
    ],
  },
  {
    name: 'Clinics & hospitals',
    more: 'break rooms, meeting rooms, or any other non-clinical space.',
    spaces: [
      { icon: 'bell', name: 'Reception', covers: 'Front desk and waiting area' },
      { icon: 'lockers', name: 'Staff rooms', covers: 'Lockers, cabinets and counters' },
      { icon: 'bookshelf', name: 'Offices', covers: 'Desks, drawers and shelves' },
      { icon: 'supplies', name: 'Supply rooms', covers: 'General supplies, grouped and labeled' },
    ],
  },
  {
    name: 'Shops & showrooms',
    more: 'break rooms, supply rooms, or any other space your team uses.',
    spaces: [
      { icon: 'boxes', name: 'Stockrooms', covers: 'Inventory and back-stock' },
      { icon: 'rack', name: 'Displays', covers: 'Shelves, racks and tables' },
      { icon: 'register', name: 'Checkout counters', covers: 'Drawers, bags and supplies' },
      { icon: 'desk', name: 'Back offices', covers: 'Desks, shelves and paperwork' },
    ],
  },
  {
    name: 'Schools & studios',
    more: 'offices, supply rooms, or any other space your team uses.',
    spaces: [
      { icon: 'board', name: 'Classrooms', covers: 'Desks, shelves and cubbies' },
      { icon: 'pencils', name: 'Materials', covers: 'Art, craft and teaching supplies' },
      { icon: 'bins', name: 'Storage', covers: 'Equipment and shared gear' },
      { icon: 'cup', name: 'Staff rooms', covers: 'Kitchens, cabinets and counters' },
    ],
  },
];

export const WORKPLACES_NOTE = 'In healthcare, we work in non-clinical spaces only.';
export const WORKPLACES_CTA = { label: 'Get a workplace quote', to: quoteRoute('Workplace') };
export const WORKPLACES_CONTACT = { label: 'Discuss a larger project', to: CONTACT_ROUTE };
export const WORKPLACES_MORE = { label: 'More about workplace organizing', to: WORKPLACE_ROUTE };
