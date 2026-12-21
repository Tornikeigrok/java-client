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
  from: string;
  delay: number;
  hit: [number, number];
  step: { x: string; y: string };
};

export const HERO_HOUSE = {
  alt: HERO_HOUSE_LABEL,
  width: 1632,
  height: 1386,
  layers: [
    { name: 'floor-1', widths: [898, 1632], pxWidth: 1632, pxHeight: 541, left: 0, top: 60.967, width: 100, from: '-6%', delay: 250, hit: [70, 100], step: { x: '-3%', y: '1.5%' } },
    { name: 'floor-2', widths: [868, 1579], pxWidth: 1579, pxHeight: 521, left: 0.98, top: 36.003, width: 96.752, from: '-10%', delay: 650, hit: [42, 70], step: { x: '-3%', y: '1.5%' } },
    { name: 'floor-3', widths: [832, 1513], pxWidth: 1513, pxHeight: 622, left: 5.025, top: 3.391, width: 92.708, from: '-10%', delay: 1050, hit: [14, 42], step: { x: '-3%', y: '1.5%' } },
    { name: 'roof', widths: [834, 1516], pxWidth: 1516, pxHeight: 416, left: 6.74, top: 0, width: 92.892, from: '-14%', delay: 1450, hit: [0, 14], step: { x: '0%', y: '-5%' } },
  ] satisfies HouseLayer[],
};

// Labels pinned to the house; each rides with its floor. x/y = where the dot sits, in % of the stacked box.
export const HERO_CALLOUTS = [
  { label: 'Closet', layer: 'floor-3', x: 28, y: 28 },
  { label: 'Kitchen', layer: 'floor-2', x: 40, y: 56 },
  { label: 'Living space', layer: 'floor-1', x: 34, y: 84 },
] satisfies { label: string; layer: HouseLayer['name']; x: number; y: number }[];

// Desktop hover hotspots: shown on a floor while it's slid out. x/y = item centre in % of the stacked box, projected
// from the Blender scene (manifest.json hotspots from the layer render).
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

// Callouts fade in once the house is built: roof delay (1450) + floor-in duration (1200, index.css) + a beat.
// Each next label follows HERO_CALLOUT_STAGGER_MS later.
export const HERO_CALLOUTS_IN_MS = 2800;
export const HERO_CALLOUT_STAGGER_MS = 150;

// Delay (ms) between each hero element's entrance.
export const HERO_STAGGER_MS = 80;
