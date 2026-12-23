// Copy + data for the landing body. Bracketed values are placeholders to replace with real numbers.
import type { Variants } from 'motion/react';

// Photos live in /public. src: null renders a labelled placeholder until the real photo exists.
export type Photo = { src: string | null; alt: string; width: number; height: number; objectPosition?: string; srcSet?: string; sizes?: string };

export const SERVICES_HEADING = { title: 'Order, made', accent: 'personal.', aside: 'From one drawer to the entire home.' };

export const SCOPE_PLAN_CELLS = 8;
export const SERVICES = [
  {
    name: 'Closets & drawers',
    pitch: 'Streamline your everyday with organized, easy-to-maintain storage.',
    includes: ['Sort and declutter', 'Create a functional layout', 'Add simple, lasting systems'],
    price: '$189+',
    duration: '3–4 hrs',
    scope: { cells: [3], label: 'One space' },
    featured: false,
  },
  {
    name: 'Kitchen & pantry',
    pitch: 'Bring calm and efficiency to the spaces you use most.',
    includes: ['Declutter and edit', 'Group and zone essentials', 'Set up intuitive, keep-it-simple systems'],
    price: '$189+',
    duration: '4–5 hrs',
    scope: { cells: [5, 6], label: 'Two connected spaces' },
    featured: false,
  },
  {
    name: 'Whole home',
    pitch: 'A comprehensive, top-to-bottom reset for a calmer, more functional home.',
    includes: ['Plan and organize every key space', 'Create a cohesive, intuitive system', 'Set up long-term habits for lasting order'],
    price: '$1,249+',
    duration: '2–3 days',
    scope: { cells: [4, 0, 5, 1, 6, 2, 7, 3], label: 'Every room' },
    featured: true,
  },
] satisfies {
  name: string;
  pitch: string;
  includes: string[];
  price: string;
  duration: string;
  scope: { cells: number[]; label: string };
  featured: boolean;
}[];

// The prices the three services don't cover, listed under them. The header's Pricing link lands on the services.
export const PRICING_EXTRAS = [
  { label: 'Reset, $449.', text: 'Two or three spaces, with a follow-up visit included.' },
  { label: 'Save 15% on recurring visits.', text: 'Any service except whole home.' },
];

// The same photo at several widths; the browser downloads only the one that fits the screen.
// sizes = how wide the whole image is drawn: twice the frame, since each side shows half of it.
const PANTRY_PHOTO = {
  src: '/pantry-before-after.webp',
  srcSet: '/pantry-before-after-960.webp 960w, /pantry-before-after-1600.webp 1600w, /pantry-before-after-2400.webp 2400w, /pantry-before-after.webp 3168w',
  sizes: '(min-width: 1280px) 1660px, (min-width: 1024px) 130vw, 190vw',
  width: 3168,
  height: 990,
};

export const BEFORE_AFTER = {
  eyebrow: 'The difference',
  title: 'Same pantry,',
  accent: 'one afternoon.',
  body: 'Drag across the shelves to play back a real two-hour visit, from the first bag out to the last label on.',
  // One side-by-side image (before | after), each half 1584x990 (16:10). objectPosition picks the half.
  before: { ...PANTRY_PHOTO, alt: 'Cluttered pantry with bags and boxes before organizing', objectPosition: 'left' },
  after: { ...PANTRY_PHOTO, alt: 'Organized pantry with glass jars and baskets after a visit', objectPosition: 'right' },
} satisfies Record<string, unknown> & { before: Photo; after: Photo };

// Slider starting position, in percent. The handle wipes left to right: "after" is revealed left of it.
export const BEFORE_AFTER_START = 50;

// The slider doubles as the visit's timeline: 0% = arrival, 100% = done. durationMinutes must be a multiple of 30 (ruler labels).
export const BEFORE_AFTER_VISIT = { startMinutes: 13 * 60, durationMinutes: 120, stepMinutes: 5 };

// Counted from the photo (approximate); recount if the photo changes. Each readout runs before -> after as you drag.
export const BEFORE_AFTER_STATS = [
  { label: 'Open bags & boxes', before: 26, after: 0 },
  { label: 'Matching jars', before: 0, after: 27 },
  { label: 'Woven baskets', before: 0, after: 7 },
];

// Pins on the shelves, in % of the frame. Each shows the problem while the clutter covers it and the fix once
// the handle has wiped past it. Both halves of the photo share the same shelf layout, so one spot fits both.
export const BEFORE_AFTER_PINS = [
  { x: 51, y: 18, before: 'Open bags, no lids', after: 'Decanted into jars' },
  { x: 72, y: 41, before: 'Pasta in three bags', after: 'Pasta by shape' },
  { x: 13, y: 80, before: 'Spills on the bottom shelf', after: 'Back-stock in baskets' },
];

// Section reads "Simple by design."; the eyebrow names it for visitors and search.
export const STEPS_HEADING = { eyebrow: 'How it works', title: 'Simple by', accent: 'design.' };
// meta = the drafting label beside each step's number: when it happens.
export const STEPS = [
  { meta: 'Under 2 minutes', title: 'Book online', body: 'Choose the spaces you want organized and a time that works for you. No calls, no quotes to chase.' },
  { meta: 'First visit, free', title: 'Free walkthrough', body: 'Your organizer learns how you actually use your space before anything moves.' },
  { meta: 'Every visit after', title: 'Same organizer, every visit', body: 'A familiar face for every follow-up, who already knows your home. Reschedule anytime for free.' },
];
// How far the middle step drops below the other two on the stepped line (px).
export const STEP_RISE_PX = 140;

export const ROOMS_HEADING = { eyebrow: 'What’s included', title: 'Nothing left to guess.', note: 'Labels, dividers and donation drop-off included.' };
export const ROOM_PHASES = { edit: 'Sort & edit', order: 'Set in order' };
export const ROOMS = [
  {
    name: 'Closet',
    edit: ['Wardrobe edited with you, piece by piece', 'Donations bagged and taken away'],
    order: ['Grouped by type and colour', 'Matching hangers throughout', 'Drawers folded file-style', 'Seasonal pieces boxed and labelled'],
  },
  {
    name: 'Bathroom',
    edit: ['Vanity and drawers edited', 'Expired products cleared out'],
    order: ['Daily essentials within reach', 'Dividers and turntables fitted', 'Back-stock grouped and labelled', 'Linen shelves folded and stacked'],
  },
  {
    name: 'Kitchen',
    edit: ['Cabinets and drawers emptied and edited', 'Expired food cleared out', 'Counters left clear'],
    order: ['Zones set for prep, cooking and serving', 'Drawer dividers fitted', 'Pantry decanted into labelled containers'],
  },
  {
    name: 'Living',
    edit: ['Shelves and media edited', 'Surfaces left clear'],
    order: ['Baskets for throws, toys and remotes', 'Paper and mail given a home', 'Entryway drop zone set up', 'Cords tidied out of sight'],
  },
];
export const ROOMS_START = 2;

export const PRICING_HEADING = { eyebrow: 'Pricing', title: 'Simple packages,', accent: 'no surprises.' };
export const PRICING_NOTE = { text: 'Not sure which fits? Your free walkthrough will tell you.', link: 'How it works', href: '#how-it-works' };
export const RECURRING_DISCOUNT_LABEL = 'Save 15%';
export const PRICING_PLANS = [
  {
    name: 'Single space',
    blurb: 'One closet, pantry or set of drawers, done properly.',
    oneTime: '$189',
    recurring: '$160',
    features: ['One space, up to 4 hours', 'Editing done with you', 'Labels and dividers included'],
    scope: { cells: [5], label: 'One space' },
    featured: false,
  },
  {
    name: 'Reset',
    blurb: 'Two or three spaces, plus a follow-up to fine-tune.',
    oneTime: '$449',
    recurring: '$382',
    features: ['Up to 3 spaces', 'Follow-up visit included', 'Same organizer every time', 'Labels and dividers included'],
    scope: { cells: [4, 5, 6], label: 'Up to three spaces' },
    featured: true,
  },
  {
    name: 'Whole home',
    blurb: 'Every room and storage space, set up as one system.',
    oneTime: '$1,249',
    recurring: null,
    features: ['All rooms and storage', 'Donation drop-off', 'Container shopping on request'],
    scope: { cells: [4, 0, 5, 1, 6, 2, 7, 3], label: 'Every room' },
    featured: false,
  },
] satisfies {
  name: string;
  blurb: string;
  oneTime: string;
  recurring: string | null;
  features: string[];
  scope: { cells: number[]; label: string };
  featured: boolean;
}[];

export const REVIEWS_HEADING = { eyebrow: 'Reviews', title: 'Words', accent: 'from home.' };
// highlight = the closing words of the quote that get the sage underline (must end the quote).
export const REVIEWS = [
  {
    quote: '[Replace with a real client quote about how their home feels after a visit.]',
    highlight: 'how their home feels after a visit.]',
    name: '[Client name]',
    detail: '[Neighborhood] · client since [year]',
  },
  { quote: '[Short real quote about the organizer.]', highlight: 'the organizer.]', name: '[Client name]', detail: '[Service]' },
  { quote: '[Short real quote about a space that stayed organized.]', highlight: 'stayed organized.]', name: '[Client name]', detail: '[Service]' },
  { quote: '[Short real quote about booking or rescheduling.]', highlight: 'booking or rescheduling.]', name: '[Client name]', detail: '[Service]' },
];
export const REVIEW_AUTOPLAY_MS = 7000;

export const FAQ_HEADING = {
  eyebrow: 'Questions',
  title: 'Good to',
  accent: 'know.',
  aside: 'Straight answers to what people ask before their first home organizing visit.',
};
// Short service promises beside the questions; keep them true to the answers below.
export const FAQ_PROMISES = [
  'Insured, background-checked organizers',
  'Nothing leaves without your OK',
  'Free rescheduling up to [24 hours] before',
  'Donations dropped off for you',
];
export const FAQS = [
  { q: 'Are your organizers insured and vetted?', a: 'Yes. Every organizer is background-checked, trained in-house and covered by our liability insurance.' },
  { q: 'Do I need to be home?', a: 'For the first visit, yes: we edit with you, so nothing leaves without your say. Follow-up visits can happen while you’re out.' },
  { q: 'Do I have to buy bins and containers?', a: 'No. We start with what you already have. If something new would help, we suggest it with a price first and only buy it with your OK.' },
  { q: 'What happens to things I don’t keep?', a: 'We bag donations and drop them off for you, and point you to the right place for anything that needs recycling or resale.' },
  { q: 'How do cancellations work?', a: 'Reschedule or cancel for free up to [24 hours] before your visit, right from your account.' },
];

export const CLOSING_CTA = {
  title: 'Your home,',
  accent: 'in order',
  body: 'Book in two minutes. The first visit includes a free walkthrough with your organizer.',
};

// ---- Motion ----
// Only opacity/transform are animated (compositor-only). Reveals fire once, so nothing re-hides on scroll back.
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const IN_VIEW = { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.2 } } as const;

export const FADE_UP = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
} satisfies Variants;

export const STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
} satisfies Variants;

// Opacity only, for elements whose position is driven elsewhere (e.g. the services highlight's `translate`).
export const FADE_IN = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.9, ease: EASE_OUT } },
} satisfies Variants;

// Step divider draws left to right.
export const LINE_DRAW = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: EASE_OUT } },
} satisfies Variants;

export const PRICE_SWAP = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.18, ease: EASE_OUT },
} as const;

// One-time sweep of the before/after handle so visitors see it's draggable.
export const BEFORE_AFTER_HINT = { keyframes: [BEFORE_AFTER_START, 32, 68, BEFORE_AFTER_START], duration: 1.8, delay: 0.3 };
