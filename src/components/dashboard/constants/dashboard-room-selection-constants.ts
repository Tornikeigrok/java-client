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
