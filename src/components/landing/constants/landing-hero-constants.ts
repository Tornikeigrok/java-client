export const HERO_SUBTEXT = 'Professional in-home organizing for a calmer, more functional home.';
export const HERO_TAGLINE = { title: 'A little more room for', accent: 'life.' };
export const HERO_CTA = { label: 'Plan your visit', to: '/book' };
export const HERO_HOUSE_LABEL = 'Cutaway of a three-storey home with a tidy closet, kitchen and living space';

export const HERO_SERVICES = [
  { name: 'Closets & drawers', price: '$189+' },
  { name: 'Kitchen & pantry', price: '$189+' },
  { name: 'Whole home', price: '$1,249+' },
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
};

export const HERO_HOUSE = {
  alt: HERO_HOUSE_LABEL,
  width: 1632,
  height: 1389,
  layers: [
    { name: 'floor-1', widths: [898, 1632], pxWidth: 1632, pxHeight: 541, left: 0, top: 61.051, width: 100, from: '0%', delay: 0, hit: [70, 100], step: { x: '-3%', y: '1.5%' } },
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
