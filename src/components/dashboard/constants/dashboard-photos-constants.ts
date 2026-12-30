import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';
import { ADD_ADDRESS_ROUTE } from './dashboard-address-constants';
import { DASHBOARD_HOME_ROUTE, VISITS_ROUTE } from './dashboard-header-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';

export const PHOTOS_META = {
  title: `Add photos · ${BRAND_NAME}`,
  description: 'Add photos of the rooms you want organized.',
};

// These match the booking API: photos per room, size of one photo, size of the whole request, and types.
export const MAX_ROOM_PHOTOS = 2;
export const MAX_PHOTO_MB = 10;
export const MAX_TOTAL_MB = 95; // the API stops at 100, and the rest of the form needs a little room
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const PHOTOS_COPY = {
  title: 'Show us',
  accent: 'the mess.',
  body: 'No tidying first. Your photos help us plan the visit.',
  progress: 'Step 3 of 3',
  rooms: 'Your rooms',
  ready: (done: number, total: number) => `${done} of ${total} ready`,
  limits: `One or two photos of each room. JPG, PNG or WebP, up to ${MAX_PHOTO_MB}\u00A0MB each.`,
  workplacePrivacy: 'Please keep people, screens, patient information and confidential papers out of your photos.',
  typical: (count: number) => `${count} in all. Show us a typical one.`,
  required: 'Add 1 or 2 photos',
  count: (count: number) => `${count} of ${MAX_ROOM_PHOTOS} photos`,
  release: 'Let go.',
  inputLabel: (room: string) => `Add photos: ${room}`,
  remove: (file: string, room: string) => `Remove ${file} from ${room}`,
  next: 'Send request',
  sending: 'Sending your request…',
};

// Shown once the request is in, over whichever page they're on by then.
export const REQUEST_SENT_TOAST = {
  title: 'Request sent.',
  description: 'We’ll look over your photos and send your quote within 48 hours.',
};

// The two shots we ask for, one per slot. The first is required.
export const PHOTO_SLOTS = [
  { title: 'The whole room', hint: 'Stand in the doorway', size: 1.7 },
  { title: 'Up close', hint: 'Optional. Open a door or drawer', size: 1 },
];

export const PHOTO_ERRORS = {
  missing: 'This room needs at least one photo.',
  type: 'Please use JPG, PNG or WebP photos.',
  size: `Each photo can be up to ${MAX_PHOTO_MB}\u00A0MB.`,
  tooMany: `Each room takes ${MAX_ROOM_PHOTOS} photos. Remove one to swap it.`,
  unreadable: 'We couldn’t open that photo. Please try another.',
  total: `Your photos add up to more than ${MAX_TOTAL_MB}\u00A0MB. Swap a few for smaller ones.`,
};

// Why a request couldn't be sent, shown above the button.
export type SendProblem = { text: string; link?: { label: string; to: string } };
export const SEND_ERRORS = {
  noTime: { text: 'Choose a day and time before you send your request.', link: { label: 'Choose a time', to: DASHBOARD_HOME_ROUTE } },
  taken: { text: 'That time is no longer open. Please pick another.', link: { label: 'Choose a time', to: DASHBOARD_HOME_ROUTE } },
  checking: { text: 'We’re still checking your time. Please try again in a moment.' },
  unchecked: { text: 'We couldn’t check your time. Check your connection, then try again.' },
  unverified: { text: 'Please verify your email before you book.', link: { label: 'Verify email', to: '/dashboard/settings' } },
  noAddress: { text: 'Please add your address before you book.', link: { label: 'Add address', to: ADD_ADDRESS_ROUTE } },
  tooMany: {
    text: `You already have ${MAX_OPEN_REQUESTS} requests waiting, so we couldn’t send this one. Accept or cancel one first.`,
    link: { label: 'See your visits', to: VISITS_ROUTE },
  },
  failed: { text: 'We couldn’t send your request. Your photos are still here, so please try again.' },
} satisfies Record<string, SendProblem>;

// Shown when someone lands here without picking rooms.
export const NO_ROOMS = {
  title: 'No rooms picked yet.',
  body: 'Choose your rooms first, then add a photo or two of each.',
  link: 'Choose rooms',
};
export const SAMPLE_PRINTS = [
  { image: '/hard-things/jeans.svg', ground: 'bg-[#D9DFDC]', pose: '-translate-x-[52%] translate-y-1 -rotate-8' },
  { image: '/hard-things/paperwork.svg', ground: 'bg-[#E9DCC6]', pose: 'translate-x-[52%] translate-y-2 rotate-9' },
  { image: '/hard-things/cables.svg', ground: 'bg-[#D3DAC6]', pose: '-translate-y-2 rotate-2' },
];

// Entrance, in ms.
export const PHOTOS_MOTION = { rooms: 150, roomGap: 90 };

// Previews are redrawn this wide at most (px), so twenty phone photos don't fill the memory.
export const PREVIEW_MAX_SIDE = 900;

// Uploads are redrawn this wide at most (px) and saved as JPEG, so a 10 MB phone photo goes out at around 1 MB.
export const UPLOAD_MAX_SIDE = 2000;
export const UPLOAD_QUALITY = 0.8;
