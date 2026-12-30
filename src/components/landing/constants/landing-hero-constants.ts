import { DEPOSIT } from '@/constants/deposit';
import { HOME_BASE, SERVICE_AREA } from '@/constants/service-area';

export const HERO_EYEBROW = `Home organizing in ${HOME_BASE}, MD`;
export const HERO_SUBTEXT = `Professional in-home organizing for a calmer, more functional home in ${SERVICE_AREA}. We organize offices and workplaces, too.`;
export const HERO_TAGLINE = { title: 'A little more room for', accent: 'life.' };
export const HERO_CTA = { label: 'Plan your visit', to: '/signin' };
export const HERO_HOUSE_LABEL = 'Cutaway of a three-storey home with a tidy closet, kitchen and living space';

export const HERO_WELCOME = {
  title: 'No need to tidy up before we come.',
  text: 'Leave everything just as it is. Seeing how you really live is how we make it work for you.',
};

export const HERO_PERKS_LABEL = 'What you get with an account';
export const HERO_PERKS = [
  { title: 'Quote in 48 hours', text: 'Send a photo or two of each room. We price it from those.' },
  { title: 'Your time is held', text: `The slot stays yours while you wait. Accept with a ${DEPOSIT} deposit to confirm.` },
  { title: 'Earn a free visit', text: 'Every visit adds points. Collect enough and the next one’s on us.' },
];

export type HouseLayer = {
  name: 'floor-1' | 'floor-2' | 'floor-3' | 'roof';
  widths: [number, number];
  pxWidth: number;
  pxHeight: number;
  left: number;
  top: number;
  width: number;
  // Entrance: how far above its place the layer starts, and when it starts coming down (ms).
  from: string;
  delay: number;
  hit: [number, number];
  step: { x: string; y: string };
  fade?: string;
};

const PLINTH_FADE = 'linear-gradient(182.4deg, black 82%, transparent 90%), linear-gradient(160.5deg, black 87%, transparent 91%)';

export const HERO_HOUSE = {
  alt: HERO_HOUSE_LABEL,
  width: 1632,
  height: 1389,
  layers: [
    { name: 'floor-1', widths: [898, 1632], pxWidth: 1632, pxHeight: 541, left: 0, top: 61.051, width: 100, from: '0%', delay: 0, hit: [70, 100], step: { x: '-3%', y: '1.5%' }, fade: PLINTH_FADE },
    { name: 'floor-2', widths: [868, 1579], pxWidth: 1579, pxHeight: 535, left: 0.98, top: 36.141, width: 96.752, from: '-4.5%', delay: 100, hit: [42, 70], step: { x: '-3%', y: '1.5%' } },
    { name: 'floor-3', widths: [832, 1513], pxWidth: 1513, pxHeight: 636, left: 5.025, top: 3.6, width: 92.708, from: '-9%', delay: 330, hit: [14, 42], step: { x: '-3%', y: '1.5%' } },
    { name: 'roof', widths: [837, 1521], pxWidth: 1521, pxHeight: 441, left: 6.556, top: 0, width: 93.199, from: '-14%', delay: 560, hit: [0, 14], step: { x: '0%', y: '-5%' } },
  ] satisfies HouseLayer[],
};

// Labels pinned to the house; each rides with its floor. x/y = where the dot sits, in % of the stacked box.
export const HERO_CALLOUTS = [
  { label: 'Closet', layer: 'floor-3', x: 28, y: 28 },
  { label: 'Kitchen', layer: 'floor-2', x: 40, y: 56 },
  { label: 'Living space', layer: 'floor-1', x: 34, y: 84 },
] satisfies { label: string; layer: HouseLayer['name']; x: number; y: number }[];

export const HERO_HOTSPOTS = [
  { layer: 'floor-3', x: 33.3, y: 27.9, title: 'Closet edit', text: 'Pared back, grouped by type and colour, with labelled bins for the rest.' },
  { layer: 'floor-3', x: 58, y: 37.6, title: 'Bedroom calm', text: 'Nightstands cleared, drawers divided, a home for everything you reach for.' },
  { layer: 'floor-2', x: 40.3, y: 56.6, title: 'Kitchen zones', text: 'Cabinets and drawers set up around how you cook: prep, cook, serve.' },
  { layer: 'floor-2', x: 78.9, y: 53.5, title: 'Pantry system', text: 'Decanted into clear jars, zoned and labelled, so restocking takes minutes.' },
  { layer: 'floor-1', x: 40.1, y: 85.4, title: 'Living room', text: 'Baskets and hidden storage for throws, toys and remotes, so surfaces stay clear.' },
] satisfies { layer: HouseLayer['name']; x: number; y: number; title: string; text: string }[];

// Photos live in /public. width/height = real pixel size (prevents layout shift). Used by the auth pages.
export const HERO_IMAGES = {
  main: { src: '/hero-entryway.webp', alt: 'Organizer folding towels onto an entryway shelf',
    width: 1454, height: 1818 },
  detail: { src: '/drawer-towels.webp', alt: 'Neatly folded towels in an open drawer',
    width: 960, height: 640 },
};

export const HERO_NEXT_SLOT = '[Thu · 10:00 am]';
export const HERO_RATING = '[4.9]';

// A floor touches down this long after it starts dropping: 64% of floor-in's 700ms (index.css). Its dust starts then.
export const HERO_LAND_AFTER_MS = 450;

// Snow dust along the edge a layer lands on: a floor's bottom front edge, or the roof's eaves (roofY). x/y = centre in % of
// the layer image, size = % of its width (wide enough to overlap into one cloud), dx/dy = drift in % of the puff's own size.
export const HERO_DUST = [
  { x: 1, y: 85, roofY: 80, size: 24, dx: -45, dy: -25 },
  { x: 15, y: 88, roofY: 60, size: 21, dx: -30, dy: 15 },
  { x: 31, y: 90, roofY: 36, size: 25, dx: -15, dy: 25 },
  { x: 48, y: 93, roofY: 42, size: 22, dx: 5, dy: 20 },
  { x: 65, y: 95, roofY: 70, size: 25, dx: 12, dy: 25 },
  { x: 83, y: 97, roofY: 95, size: 24, dx: 22, dy: 20 },
  { x: 99, y: 80, roofY: 74, size: 24, dx: 45, dy: -25 },
];

export const HERO_CALLOUTS_IN_MS = 1600;
export const HERO_CALLOUT_STAGGER_MS = 150;

// Delay (ms) between each hero element's entrance.
export const HERO_STAGGER_MS = 80;

// Seasonal snowfall over the house: set to false after the holidays.
export const HERO_SNOW_ENABLED: boolean = true;
export const HERO_SNOW_IN_MS = 1500;

// Santa's first flight starts this long after load. He's part of the season, so HERO_SNOW_ENABLED turns him off too.
export const HERO_SLEIGH_IN_MS = 2600;

export type SnowSheet = {
  depth: 'back' | 'front';
  tile: [number, number];
  drift: number;
  seconds: number;
  desktopOnly?: boolean;
  flakes: [x: number, y: number, radius: number][];
};

// Each sheet is one repeating tile of flakes (px) that falls exactly one tile per loop, so it never visibly restarts.
// drift = tiles moved sideways per loop (whole numbers only, or the loop jumps). Keep flakes a radius away from tile edges.
export const HERO_SNOW_SHEETS: SnowSheet[] = [
  { depth: 'back', tile: [173, 211], drift: 0, seconds: 10, flakes: [[21, 34, 2.7], [88, 12, 2.2], [141, 71, 2.9], [52, 103, 2.4], [112, 139, 2.7], [17, 171, 2.2], [156, 188, 2.5], [76, 194, 2.9]] },
  { depth: 'back', tile: [239, 283], drift: -1, seconds: 10.5, desktopOnly: true, flakes: [[33, 58, 3.6], [121, 24, 3.1], [207, 97, 3.7], [74, 149, 3.2], [168, 193, 3.6], [22, 238, 3.1], [128, 262, 3.4]] },
  { depth: 'front', tile: [281, 337], drift: 0, seconds: 8.5, flakes: [[47, 41, 4.4], [193, 88, 3.9], [107, 157, 4.8], [251, 211, 4.1], [29, 263, 4.2], [163, 301, 4.6]] },
  { depth: 'front', tile: [397, 449], drift: -1, seconds: 9, desktopOnly: true, flakes: [[71, 92, 6.1], [289, 47, 5.4], [183, 231, 6.5], [351, 318, 5.6], [58, 389, 6]] },
];

// Living details start once the house is built, together with the snow. All positions are in % of their layer's image.
export const HERO_DETAILS_IN_MS = 1500;
export const HERO_FIRE = { layer: 'floor-1', x: 68.8, y: 64 } satisfies { layer: HouseLayer['name']; x: number; y: number };
export const HERO_SMOKE = { layer: 'roof', x: 84.3, y: 16, puffs: 7, seconds: 7 } satisfies { layer: HouseLayer['name']; x: number; y: number; puffs: number; seconds: number };

// Bulbs that glow on and off, measured from the renders. Neighbours in a list take turns.
export const HERO_LIGHTS: { layer: HouseLayer['name']; outdoor?: boolean; bulbs: [x: number, y: number][] }[] = [
  // Trees
  { layer: 'floor-1', bulbs: [[18.3, 36.6], [19.1, 39.4], [17.8, 45.1], [19.7, 44.4], [17.3, 50.6], [19.5, 54.9], [17, 58], [20.5, 57.3], [18.8, 62.5], [16.7, 66.7], [21.2, 63], [14.1, 66]] },
  { layer: 'floor-3', bulbs: [[42.6, 67.5], [43.6, 70.4], [42.4, 74.5], [43.5, 76.1], [40.9, 75]] },
  // Side wall
  { layer: 'floor-1', outdoor: true, bulbs: [[92.6, 26.8], [90.6, 29.6], [92.3, 38.4], [90.6, 37.9], [92.4, 46], [88.4, 52.5], [90.9, 46], [93.6, 52.7], [88.4, 61.6], [92.7, 61], [90.6, 58.4], [95.1, 66.4], [93, 72.3], [95.3, 54.7]] },
  { layer: 'floor-2', outdoor: true, bulbs: [[92.7, 29.3], [97.2, 29.3], [95.1, 36.3], [92.7, 41.3], [97.2, 41.5], [90.4, 43.7], [94.7, 48.4], [92.6, 50.7], [97.4, 56.3], [90.2, 59.3], [94.4, 64.1], [92.7, 62.6], [97.7, 72], [94.7, 75.3]] },
  { layer: 'floor-3', outdoor: true, bulbs: [[94.8, 56.9], [91.1, 57.5], [92.2, 62.9], [95.6, 65.7], [89.8, 63.4], [94.6, 70.1], [92.3, 70.4], [95.8, 75], [89.8, 70.4], [94.1, 83.3], [94.3, 76.4], [95.7, 81.6]] },
  // Eaves
  { layer: 'roof', outdoor: true, bulbs: [[2.2, 80.3], [5.1, 75.5], [20.2, 50.1], [23.8, 46.3], [27.3, 42.4], [30.8, 39.2], [34.3, 36.1], [38, 32.7], [41.4, 34.7], [45, 38.8], [48.6, 42.6], [52.2, 46.7], [55.8, 51], [59.2, 55.3], [62.8, 59.6], [66.4, 63.9], [69.9, 68.7], [73.2, 75.3], [76.5, 81.6], [79.9, 88.2], [83.2, 95]] },
];
