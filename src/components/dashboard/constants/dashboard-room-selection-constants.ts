import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const ROOM_SELECTION_META = {
  title: `Choose rooms · ${BRAND_NAME}`,
  description: 'Choose the rooms you want organized on your visit.',
};

export const ROOM_SELECTION_COPY = {
  title: 'Choose',
  accent: 'your rooms.',
  body: 'Select everything you’d like organized.',
  rooms: 'Rooms',
  pickAny: 'As many as you like',
  other: { label: 'Tell us which space', placeholder: 'Attic, storage unit, studio…' },
  notes: {
    title: 'Anything we should know?',
    hint: 'Optional. What bothers you most, what to leave alone, or how to get in.',
    placeholder: 'Start with the pantry. Please leave the desk as it is.',
  },
  next: 'Continue to photos',
};

export const ROOM_ERRORS = {
  none: 'Please choose at least one room.',
  other: 'Please tell us which space.',
};

export const VISIT_COPY = {
  change: 'Change time',
  choose: 'Choose a time',
  loading: 'Finding your visit…',
  none: { title: 'No time chosen yet.', body: 'Pick a day and time first, then come back to your rooms.' },
  taken: { title: 'That time is no longer open.', body: 'Someone may have just booked it. Please pick another.' },
  error: { title: 'We couldn’t load your visit.', body: 'Check your connection, then choose your time again.' },
};

export const BOOKING_STEPS = {
  title: 'Your booking',
  progress: 'Step 2 of 3',
  time: { label: 'Day and time' },
  rooms: { label: 'Rooms and notes', hint: 'You’re here. Pick rooms and leave a note if you like.', change: 'Change rooms' },
  photos: { label: 'Photos', hint: 'Add one or two of each room, then send your request.', current: 'You’re here. One or two of each room is plenty.' },
};

// Entrance, in ms: when each part starts, and the gap between its lines.
export const ROOM_SELECTION_MOTION = { title: 0, steps: 250, rows: 150, notes: 750, titleGap: 90, stepGap: 140, rowGap: 55 };

export const OTHER_ROOM_MAX_LENGTH = 80;
// Matches the limit on customerNote in the booking API.
export const NOTES_MAX_LENGTH = 1000;

export const OTHER_ROOM = 'Somewhere else';
export const ROOMS = [
  { name: 'Kitchen', covers: 'Cabinets, drawers, counters' },
  { name: 'Pantry', covers: 'Shelves, dry goods, back-stock' },
  { name: 'Closet', covers: 'Clothing, shoes, accessories' },
  { name: 'Bedroom', covers: 'Dressers, nightstands, linens' },
  { name: 'Bathroom', covers: 'Vanity, medicine cabinet, towels' },
  { name: 'Living room', covers: 'Shelving, media, toys' },
  { name: 'Entryway', covers: 'Coats, shoes, mail' },
  { name: 'Home office', covers: 'Desk, paperwork, cables' },
  { name: 'Garage', covers: 'Tools, seasonal, storage' },
  { name: OTHER_ROOM, covers: 'Name any other space' },
];

export const WORKPLACE_SPACES: typeof ROOMS = [
  { name: 'Reception', covers: 'Front desk, waiting area' },
  { name: 'Workstations', covers: 'Desks, drawers, cables' },
  { name: 'Private offices', covers: 'Desks, shelves, paperwork' },
  { name: 'Meeting rooms', covers: 'Cabinets, equipment, supplies' },
  { name: 'Break rooms', covers: 'Kitchens, cabinets, counters' },
  { name: 'Supply rooms', covers: 'Shelves, stock, labels' },
  { name: 'File rooms', covers: 'Shelves, boxes, binders' },
  { name: 'Stockrooms', covers: 'Inventory, back-stock, tools' },
  { name: 'Shop floor', covers: 'Displays, shelving, checkout' },
  { name: OTHER_ROOM, covers: 'Name any other space' },
];

export type Place = 'HOME' | 'WORKPLACE';

export const PLACES: { value: Place; label: string; hint: string }[] = [
  { value: 'HOME', label: 'Home', hint: 'Any room you live in' },
  { value: 'WORKPLACE', label: 'Workplace', hint: 'Offices, clinics, shops' },
];
export const PLACE_LEGEND = 'What are we organizing?';

export const PLACE_SPACES: Record<Place, typeof ROOMS> = { HOME: ROOMS, WORKPLACE: WORKPLACE_SPACES };

export const MAX_SPACE_COUNT = 20;
export const SPACE_COUNT_COPY = {
  label: 'How many',
  group: (space: string) => `How many: ${space}`,
  fewer: (space: string) => `One fewer: ${space}`,
  more: (space: string) => `One more: ${space}`,
};

export const BUSINESS_NAME_MAX_LENGTH = 80;
export const VISIT_ADDRESS_MAX_LENGTH = 160;
export const WORKPLACE_NOTES_MAX_LENGTH = 700;

export const WORKPLACE_COPY = {
  otherPlaceholder: 'Mail room, classroom, studio…',
  notesPlaceholder: 'Start with the supply room. Please check in at the front desk.',
  clinical: 'In clinics and hospitals, we organize non-clinical spaces only. We don’t handle patient records, medication or treatment areas.',
  larger: {
    title: 'Have a larger project in mind?',
    body: 'For whole departments or many rooms, we’ll put together a plan for your space.',
    link: 'Discuss your project',
  },
  details: {
    title: 'Where should we come?',
    hint: 'For this visit only. The address in your settings stays the same.',
    businessName: { label: 'Business name', placeholder: 'Maple Street Dental' },
    visitAddress: { label: 'Workplace address, with ZIP code', placeholder: '12 Main St, Suite 4, New York, NY 10001' },
    useSaved: 'Use my saved address',
  },
};

export const WORKPLACE_ERRORS = {
  businessName: 'Please enter the business name.',
  visitAddress: 'Please enter the street number and name, city, state and ZIP code.',
  customerNote: `Please keep your note to ${WORKPLACE_NOTES_MAX_LENGTH} characters or fewer.`,
};

export const WORKPLACE_NOTE_LABELS = { businessName: 'Workplace', visitAddress: 'Visit address' };
