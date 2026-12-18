// Copy + data for the landing body. Bracketed values are placeholders to replace with real numbers.
import type { Variants } from 'motion/react';

// Photos live in /public. src: null renders a labelled placeholder until the real photo exists.
export type Photo = { src: string | null; alt: string; width: number; height: number; objectPosition?: string };

export const PROOF_STATS = [
  { value: '[#]', label: 'Homes cared for' },
  { value: '[4.9]', label: 'Average rating' },
  { value: '[6 hrs]', label: 'Saved each month' },
  { value: '1', label: 'Crew, every visit' },
];

export const SERVICES_HEADING = { eyebrow: 'Services', title: 'Three ways', accent: 'we help' };
export const SERVICES = [
  {
    name: 'Cleaning',
    pitch: 'Top-to-bottom cleaning for the rooms you live in, on a schedule that fits your week.',
    price: 'from [$129]',
    photo: { src: '/drawer-towels.webp', alt: 'Neatly folded towels in an open drawer', width: 960, height: 640 },
  },
  {
    name: 'Organizing',
    pitch: 'Closets, pantries and drawers sorted into systems that stay tidy long after we leave.',
    price: 'from [$189]',
    photo: { src: '/hero-entryway.webp', alt: 'Organizer folding towels onto an entryway shelf', width: 1454, height: 1818 },
  },
  {
    name: 'Move-in / out',
    pitch: 'A deep reset for empty rooms, so you hand over the keys or settle in without the scrubbing.',
    price: 'from [$249]',
    photo: { src: null, alt: 'Empty, freshly cleaned living room', width: 1200, height: 1500 },
  },
] satisfies { name: string; pitch: string; price: string; photo: Photo }[];

export const BEFORE_AFTER = {
  eyebrow: 'The difference',
  title: 'Same pantry,',
  accent: 'one afternoon',
  body: 'Drag to see what a single organizing visit does to a pantry that had given up.',
  // One side-by-side image (before | after), each half 1584x990 (16:10). objectPosition picks the half.
  before: { src: '/pantry-before-after.webp', alt: 'Cluttered pantry with bags and boxes before organizing', width: 3168, height: 990, objectPosition: 'left' },
  after: { src: '/pantry-before-after.webp', alt: 'Organized pantry with glass jars and baskets after a visit', width: 3168, height: 990, objectPosition: 'right' },
} satisfies Record<string, unknown> & { before: Photo; after: Photo };

// Slider starting position, in percent.
export const BEFORE_AFTER_START = 50;

export const STEPS_HEADING = { eyebrow: 'How it works', title: 'Three steps to', accent: 'a calmer home' };
export const STEPS = [
  { title: 'Book online', body: 'Pick a service and a time in under two minutes. No calls, no quotes to chase.' },
  { title: 'Free walkthrough', body: 'Your crew lead walks the home with you on the first visit and notes what matters to you.' },
  { title: 'Same crew, every visit', body: 'The people who learned your home keep coming back. Reschedule anytime for free.' },
];

export const ROOMS_HEADING = { eyebrow: 'What’s included', title: 'Room by room,', accent: 'nothing vague' };
export const ROOMS = [
  {
    name: 'Kitchen',
    items: ['Counters, backsplash and sink scrubbed', 
      'Appliance exteriors wiped and polished', 
      'Stovetop degreased', 'Cabinet fronts and handles wiped', 
      'Floors vacuumed and mopped', 'Trash emptied and relined'],
  },
  {
    name: 'Bathroom',
    items: ['Shower, tub and tile scrubbed', 'Toilet cleaned inside and out', 
      'Mirrors and fixtures polished', 'Vanity and sink sanitized', 
      'Towels folded or replaced', 'Floors vacuumed and mopped'],
  },
  {
    name: 'Bedroom',
    items: ['Beds made, linens changed on request', 'Surfaces and shelves dusted', 
      'Nightstands cleared and wiped', 'Mirrors and glass polished', 
      'Floors vacuumed, under-bed reachable areas', 'Clothes folded and put away'],
  },
  {
    name: 'Living',
    items: ['Surfaces, shelves and decor dusted', 'Cushions fluffed and throws folded', 
      'Electronics and remotes wiped', 'Baseboards and switches wiped', 
      'Upholstery vacuumed', 'Floors vacuumed and mopped'],
  },
];

export const PRICING_HEADING = { eyebrow: 'Pricing', title: 'Simple packages,', accent: 'no surprises' };
export const RECURRING_DISCOUNT_LABEL = 'Save 15%';
export const PRICING_PLANS = [
  {
    name: 'Refresh',
    blurb: 'Regular cleaning for apartments and smaller homes.',
    oneTime: '$129',
    recurring: '$110',
    features: ['Up to 2 bedrooms', 'All rooms on the checklist', 'Supplies included'],
    featured: false,
  },
  {
    name: 'Reset',
    blurb: 'Cleaning plus one organizing zone each visit.',
    oneTime: '$219',
    recurring: '$186',
    features: ['Up to 4 bedrooms', 'One organizing zone per visit', 'Same crew every time', 'Supplies included'],
    featured: true,
  },
  {
    name: 'Move',
    blurb: 'A deep clean for empty homes, before or after the boxes.',
    oneTime: '$249',
    recurring: null,
    features: ['Inside cabinets and appliances', 'Walls and baseboards', 'Ready for handover'],
    featured: false,
  },
] satisfies { name: string; blurb: string; oneTime: string; recurring: string | null; features: string[]; featured: boolean }[];

export const REVIEWS_HEADING = { eyebrow: 'Reviews', title: 'Homes that', accent: 'stayed calm' };
export const FEATURED_REVIEW = {
  quote: '[Replace with a real client quote about how their home feels after a visit.]',
  name: '[Client name]',
  detail: '[Neighborhood] · client since [year]',
};
export const REVIEWS = [
  { quote: '[Short real quote about the crew.]', name: '[Client name]', detail: '[Service]' },
  { quote: '[Short real quote about organizing.]', name: '[Client name]', detail: '[Service]' },
  { quote: '[Short real quote about booking or rescheduling.]', name: '[Client name]', detail: '[Service]' },
];

export const FAQ_HEADING = { eyebrow: 'Questions', title: 'Good to', accent: 'know' };
export const FAQS = [
  { q: 'Are your crews insured and vetted?', a: 'Yes. Every crew member is background-checked, trained in-house and covered by our liability insurance.' },
  { q: 'Do I need to be home?', a: 'No. Many clients share a door code or leave a key. We note access details on your first walkthrough.' },
  { q: 'What about pets?', a: 'We love them. Let us know when booking and we’ll keep doors closed and use pet-safe products.' },
  { q: 'Do you bring supplies?', a: 'Always. Every visit includes our own supplies and equipment. Prefer your products? We’ll use those instead.' },
  { q: 'How do cancellations work?', a: 'Reschedule or cancel for free up to [24 hours] before your visit, right from your account.' },
];

export const CLOSING_CTA = {
  title: 'Your week,',
  accent: 'handled',
  body: 'Book in two minutes. The first visit includes a free walkthrough with your crew lead.',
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

// Photo eases from slightly zoomed in to rest as its card reveals.
export const IMAGE_SETTLE = {
  hidden: { scale: 1.12 },
  show: { scale: 1, transition: { duration: 1.2, ease: EASE_OUT } },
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

// ---- Window light ----
// Sunlight falling through a 3x2 window onto the sage sections. Mullions match the sage background,
// panes are warm light; the whole shape is skewed and blurred so it reads as light, not a drawing.
const SAGE = '#DDE3D3';
export const WINDOW_LIGHT_BACKGROUND = [
  `repeating-linear-gradient(90deg, transparent 0 29%, ${SAGE} 29% 33.34%)`,
  `linear-gradient(0deg, transparent 0 46%, ${SAGE} 46% 54%, transparent 54%)`,
  'rgba(255, 249, 235, 0.75)',
].join(', ');
