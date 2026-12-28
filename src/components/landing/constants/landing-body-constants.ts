import { LATE_CANCELLATION_FEE } from '@/constants/cancellation';
import { DEPOSIT } from '@/constants/deposit';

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
    price: 'From $150',
    scope: { cells: [3], label: 'One space' },
    featured: false,
  },
  {
    name: 'Kitchen & pantry',
    pitch: 'Bring calm and efficiency to the spaces you use most.',
    includes: ['Declutter and edit', 'Group and zone essentials', 'Set up intuitive, keep-it-simple systems'],
    price: 'From $189',
    scope: { cells: [5, 6], label: 'Two connected spaces' },
    featured: false,
  },
  {
    name: 'Whole home',
    pitch: 'A comprehensive, top-to-bottom reset for a calmer, more functional home.',
    includes: ['Plan and organize every key space', 'Create a cohesive, intuitive system', 'Set up long-term habits for lasting order'],
    price: 'By quote',
    scope: { cells: [4, 0, 5, 1, 6, 2, 7, 3], label: 'Every room' },
    featured: true,
  },
] satisfies {
  name: string;
  pitch: string;
  includes: string[];
  price: string;
  scope: { cells: number[]; label: string };
  featured: boolean;
}[];

// How pricing works, listed under the services. The header's Pricing link lands on the services.
export const PRICING_EXTRAS = [
  { label: 'Every visit starts with a free quote.', text: 'Your price depends on your rooms, how full they are and the time they need.' },
  { label: 'See your price first.', text: `Send photos and get a quote within 48 hours. If it suits you, a ${DEPOSIT} deposit confirms your visit.` },
  { label: 'Save 15% on recurring visits.', text: 'Any service except whole home.' },
];

// The same photo at several widths; the browser downloads only the one that fits the screen.
// sizes = how wide the whole image is drawn: twice the frame, since each side shows half of it.
const PANTRY_PHOTO = {
  src: '/pantry-before-after.webp',
  srcSet: '/pantry-before-after-960.webp 960w, /pantry-before-after-1600.webp 1600w, /pantry-before-after-2400.webp 2400w, /pantry-before-after.webp 3168w',
  sizes: '(min-width: 1280px) 1740px, (min-width: 1024px) 134vw, 190vw',
  width: 3168,
  height: 990,
};

export const BEFORE_AFTER = {
  eyebrow: 'The difference',
  title: 'Same pantry,',
  accent: 'one afternoon.',
  body: 'A home organizer works one shelf at a time: empty it, edit it, give everything a place. Tap a shelf to sort it.',
  // One side-by-side image (before | after), each half 1584x990 (16:10). objectPosition picks the half.
  before: { ...PANTRY_PHOTO, alt: 'Cluttered pantry with bags and boxes before organizing', objectPosition: 'left' },
  after: { ...PANTRY_PHOTO, alt: 'Organized pantry with glass jars and baskets after a visit', objectPosition: 'right' },
} satisfies Record<string, unknown> & { before: Photo; after: Photo };

export const BEFORE_AFTER_LABELS = {
  shelves: 'Pantry shelves',
  sort: 'Sort this shelf',
  undo: 'Undo',
  sorted: 'shelves sorted',
  sortAll: 'Sort the whole pantry',
  reset: 'Start over',
};

// Top to bottom, as in the photo. board = the middle of the shelf's board and cut = just under it, in % of the photo's
// height; both halves share the same shelves. Measure again if the photo changes.
export const PANTRY_SHELVES = [
  { name: 'Cereal & nuts', before: 'Open bags, no lids', after: 'Decanted into jars', board: 26.8, cut: 30.2 },
  { name: 'Flour & pasta', before: 'Spilling from boxes', after: 'One jar for each', board: 49.7, cut: 51.6 },
  { name: 'Fruit & vegetables', before: 'Loose in a pile', after: 'Sorted into baskets', board: 68.6, cut: 69.8 },
  { name: 'Beans & back-stock', before: 'Bags behind bags', after: 'Everything in a row', board: 87.9, cut: 100 },
];

// Section reads "Simple by design."; the eyebrow names it for visitors and search.
export const STEPS_HEADING = { eyebrow: 'How it works', title: 'Simple by', accent: 'design.' };
// meta = the drafting label beside each step's number: when it happens.
export const STEPS = [
  { meta: 'Under 2 minutes', title: 'Book online', body: `Choose your spaces and a time that works for you, and send a few photos. We’ll reply with a clear quote, and a ${DEPOSIT} deposit confirms it.` },
  { meta: 'First visit', title: 'Walkthrough', body: 'Your organizer learns how you actually use your space before anything moves.' },
  { meta: 'Every visit after', title: 'Same organizer, every visit', body: 'A familiar face for every follow-up, who already knows your home. Reschedule anytime for free.' },
];
export const STEP_TREADS_PX = [356, 268, 180];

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

export const REVIEWS_HEADING = { eyebrow: 'Reviews', title: 'Words', accent: 'from home.' };
// highlight = the closing words of the quote that get the sage underline (must end the quote).
export const REVIEWS = [
  {
    quote: 'I didn’t need a picture-perfect kitchen. I needed one that made everyday life easier. They understood exactly that.',
    highlight: 'They understood exactly that.',
    name: 'Natalie Hayes',
    detail: '2026',
  },
  {
    quote: 'Not once did I feel judged for the state of my home. That alone made the experience worth it.',
    highlight: 'made the experience worth it.',
    name: 'Lauren Whitmore',
    detail: '2026',
  },
  {
    quote: 'It’s been three weeks, and everything is still where they left it. That’s what impressed me most.',
    highlight: 'what impressed me most.',
    name: 'Audrey Collins',
    detail: '2026',
  },
  {
    quote: 'No awkward consultations or unexpected costs. Just genuinely thoughtful people who are very good at what they do.',
    highlight: 'very good at what they do.',
    name: 'Elena Dawson',
    detail: '2026',
  },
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
  'Free rescheduling up to 24 hours before',
  'Donations dropped off for you',
];
export const FAQS = [
  { q: 'Are your organizers insured and vetted?', a: 'Yes. Every organizer is background-checked, trained in-house and covered by our liability insurance.' },
  { q: 'Do I need to be home?', a: 'For the first visit, yes: we edit with you, so nothing leaves without your say. Follow-up visits can happen while you’re out.' },
  { q: 'Do I have to buy bins and containers?', a: 'No. We start with what you already have. If something new would help, we suggest it with a price first and only buy it with your OK.' },
  { q: 'What happens to things I don’t keep?', a: 'We bag donations and drop them off for you, and point you to the right place for anything that needs recycling or resale.' },
  { q: 'Do I pay anything upfront?', a: `Quotes are free. When you accept one, you pay a ${DEPOSIT} deposit by card to confirm your visit. It counts toward your total. After your visit, we charge the remaining balance to the same card.` },
  { q: 'How do cancellations work?', a: `Reschedule or cancel for free up to 24 hours before your visit, right from your account. If you cancel in that time, we’ll refund your deposit. If you cancel later, there’s a ${LATE_CANCELLATION_FEE} fee.` },
];

export const CLOSING_CTA = {
  title: 'Your home,',
  accent: 'in order',
  body: 'Book in two minutes. The first visit includes a walkthrough with your organizer.',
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
