import { MOBILE_BREAKPOINT } from '@/constants/breakpoints';
import { DEPOSIT } from '@/constants/deposit';
import { HOME_BASE, SERVICE_AREA } from '@/constants/service-area';
import type { Mote } from '../utils/motes';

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
    { name: 'floor-2', widths: [868, 1579], pxWidth: 1579, pxHeight: 574, left: 0.98, top: 36.141, width: 96.752, from: '-4.5%', delay: 100, hit: [42, 70], step: { x: '-3%', y: '1.5%' } },
    { name: 'floor-3', widths: [832, 1513], pxWidth: 1513, pxHeight: 686, left: 5.025, top: 3.6, width: 92.708, from: '-9%', delay: 330, hit: [14, 42], step: { x: '-3%', y: '1.5%' } },
    { name: 'roof', widths: [837, 1521], pxWidth: 1521, pxHeight: 441, left: 6.556, top: 0, width: 93.199, from: '-14%', delay: 560, hit: [0, 14], step: { x: '0%', y: '-5%' } },
  ] satisfies HouseLayer[],
};

// Labels pinned to the house; each rides with its floor. x/y = where the dot sits, in % of the stacked box.
export const HERO_CALLOUTS = [
  { label: 'Closet', layer: 'floor-3', x: 28, y: 28 },
  { label: 'Kitchen', layer: 'floor-2', x: 40, y: 56 },
  { label: 'Living space', layer: 'floor-1', x: 34, y: 84 },
] satisfies { label: string; layer: HouseLayer['name']; x: number; y: number }[];

export type FloorNote = {
  layer: HouseLayer['name'];
  y: number;
  title: string;
  text: string;
  outline: [x: number, y: number][];
  mobile: { y: number; from: number };
};

export const HERO_FLOOR_NOTES: FloorNote[] = [
  { layer: 'floor-3', y: 20.5, title: 'Top boxes', mobile: { y: 16, from: 2 }, text: 'Off-season, labelled', outline: [[297, 235], [297, 219], [465, 226], [465, 262], [297, 255]] },
  { layer: 'floor-3', y: 29.9, title: 'Hanging rail', mobile: { y: 30, from: 2 }, text: 'Sorted by type', outline: [[291, 365], [291, 269], [465, 276], [465, 393], [291, 385]] },
  { layer: 'floor-3', y: 39.2, title: 'Shoe shelf', mobile: { y: 44, from: 3 }, text: 'Daily pairs in reach', outline: [[294, 410], [294, 399], [465, 400], [465, 427], [294, 421]] },
  { layer: 'floor-2', y: 49.5, title: 'Dishes', mobile: { y: 44.6, from: 2 }, text: 'Stacked by the sink', outline: [[370, 235], [370, 223], [446, 223], [446, 249], [370, 247]] },
  { layer: 'floor-2', y: 58.6, title: 'Drawers', mobile: { y: 72.6, from: 4 }, text: 'Divided, never mixed', outline: [[344, 312], [344, 257], [455, 260], [455, 358], [344, 353]] },
  { layer: 'floor-2', y: 67.7, title: 'Island', mobile: { y: 58.6, from: 3 }, text: 'Prep tools below', outline: [[456, 400], [456, 283], [783, 297], [826, 280], [826, 403], [792, 421], [771, 421], [771, 415], [497, 399], [474, 407], [456, 407]] },
  { layer: 'floor-1', y: 76.5, title: 'Throws', mobile: { y: 68, from: 1 }, text: 'Folded, close by', outline: [[538, 275], [618, 272], [617, 317], [576, 337], [574, 370], [553, 366], [533, 377], [510, 365], [508, 330], [535, 321]] },
  { layer: 'floor-1', y: 85.7, title: 'Toy basket', mobile: { y: 96, from: 9 }, text: 'One easy drop spot', outline: [[431, 400], [428, 388], [437, 380], [442, 376], [460, 375], [483, 375], [489, 381], [495, 388], [492, 412], [490, 427], [476, 431], [448, 431], [434, 427]] },
  {
    layer: 'floor-1',
    y: 94.8,
    title: 'Coffee table',
    mobile: { y: 82, from: 21 },
    text: 'Only daily things',
    outline: [[578, 410], [574, 395], [576, 380], [592, 371], [614, 367], [616, 348], [602, 328], [608, 313], [630, 309], [649, 322], [637, 346], [637, 357], [690, 357], [694, 360], [745, 360], [747, 368], [775, 369], [776, 349], [786, 349], [787, 370], [796, 374], [799, 385], [797, 408], [785, 422], [750, 432], [690, 437], [630, 433], [595, 424]],
  },
];

export const HERO_FLOOR_CLOSINGS: Omit<FloorNote, 'outline' | 'mobile'>[] = [
  { layer: 'floor-3', y: 32, title: 'And everything else up here.', text: 'Bedrooms, bathrooms, attic.' },
  { layer: 'floor-2', y: 57, title: 'And everything around it.', text: 'Pantry, laundry, home office.' },
  { layer: 'floor-1', y: 84, title: 'And every other corner.', text: 'Entryway, garage, basement.' },
];

export const HERO_DIM = {
  rest: 'none',
  active: 'brightness(0.72) saturate(0.85)',
  others: 'brightness(0.58) saturate(0.75)',
};
export const HERO_MARK_IN_MS = 320;
export const HERO_MARK_STAGGER_MS = 140;
export const HERO_MARK_LIT_AFTER_MS = 250;
export const HERO_MARK_NOTE_AFTER_MS = 520;
export const HERO_MARK_LEADER_X = { desktop: 90, mobile: 1500 };
export const HERO_CLOSING_IN_MS = 1300;
export const HERO_CLOSING_LIGHT = 0.65;

export const HERO_SCOPE = 'If it’s in your home, we can organize it: bedrooms, closets, bathrooms, pantry, laundry, home office, garage and every room between.';
export const HERO_SCOPE_MOBILE = {
  title: 'From attic to garage.',
  text: 'Bedrooms, closets, kitchen, bathrooms, laundry, basement and every room between.',
};
export const HERO_IN_VIEW = 0.4;

export const HERO_TOUR: Pick<FloorNote, 'layer' | 'title' | 'text'>[] = [
  { layer: 'floor-3', title: 'Every room upstairs.', text: 'Bedrooms, closets, bathrooms, attic.' },
  { layer: 'floor-2', title: 'The busiest floor.', text: 'Kitchen, pantry, laundry, home office.' },
  { layer: 'floor-1', title: 'Down to the garage.', text: 'Living room, entryway, garage, basement.' },
];
export const HERO_TOUR_MEDIA = `(max-width: ${MOBILE_BREAKPOINT - 1}px) and (prefers-reduced-motion: no-preference)`;
export const HERO_TOUR_IN_MS = 2400;
export const HERO_TOUR_STEP_MS = 3800;

export const HERO_NEXT_SLOT = '[Thu · 10:00 am]';
export const HERO_RATING = '[4.9]';

// A floor touches down this long after it starts dropping: 64% of floor-in's 700ms (index.css). Its dust, leaves and sunlight start then.
export const HERO_LAND_AFTER_MS = 450;

// Dust along the edge a layer lands on: a floor's bottom front edge, or the roof's eaves (roofY). x/y = centre in % of
// the layer image, size = % of its width (wide enough to overlap into one cloud), dx/dy = drift in % of the puff's own size.
export const HERO_DUST = [
  { x: 1, y: 81, roofY: 80, size: 24, dx: -45, dy: -25 },
  { x: 15, y: 83, roofY: 60, size: 21, dx: -30, dy: 15 },
  { x: 31, y: 84, roofY: 36, size: 25, dx: -15, dy: 25 },
  { x: 48, y: 86, roofY: 42, size: 22, dx: 5, dy: 20 },
  { x: 65, y: 88, roofY: 70, size: 25, dx: 12, dy: 25 },
  { x: 83, y: 90, roofY: 95, size: 24, dx: 22, dy: 20 },
  { x: 99, y: 76, roofY: 74, size: 24, dx: 45, dy: -25 },
];

export const HERO_LEAVES = [
  { x: 5, y: 82, size: 1.5, dx: -260, dy: 1300, turn: -300, color: '#7E9466', delay: 0 },
  { x: 29, y: 84, size: 1.2, dx: 220, dy: 950, turn: 260, color: '#5E6E4F', delay: 90, desktopOnly: true },
  { x: 53, y: 86, size: 1.4, dx: -200, dy: 1150, turn: -220, color: '#93A576', delay: 40 },
  { x: 77, y: 89, size: 1.2, dx: 280, dy: 1000, turn: 320, color: '#6F8458', delay: 130, desktopOnly: true },
];

export const HERO_CALLOUTS_IN_MS = 1600;
export const HERO_CALLOUT_STAGGER_MS = 150;

// Delay (ms) between each hero element's entrance.
export const HERO_STAGGER_MS = 80;

// Seasonal snowfall over the house: set to false after the holidays.
export const HERO_SNOW_ENABLED: boolean = false;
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
export const HERO_SMOKE = { layer: 'roof', x: 84.2, y: 13, puffs: 7, seconds: 7 } satisfies { layer: HouseLayer['name']; x: number; y: number; puffs: number; seconds: number };

export const HERO_FRAME = {
  layer: 'floor-3' as HouseLayer['name'],
  x: 31.659,
  y: 27.259,
  width: 9.914,
  ratio: '300 / 610',
  nail: '54.22% 18.15%',
  wall: { from: 'matrix(0.3222, -0.119, 0, 1, 0, 0)', to: 'matrix(3.1037, 0.3693, 0, 1, 0, 0)' },
};

export const HERO_LAMPS = {
  layer: 'floor-2' as HouseLayer['name'],
  x: 30.906,
  y: 13.066,
  width: 19.379,
  ratio: '612 / 220',
  hook: '49.75% 10.9%',
  swings: [
    { sway: 8, delay: 0 },
    { sway: 6.8, delay: 70 },
    { sway: 8.8, delay: 140 },
  ],
};

export const HERO_SUNLIGHT: { layer: HouseLayer['name']; delay: number; motes: Mote[] }[] = [
  { layer: 'floor-1', delay: 0, motes: [[16, 72, 0.4, 11], [21, 60, 0.5, 13], [26, 76, 0.35, 10], [31, 66, 0.45, 12]] },
  { layer: 'floor-2', delay: -5, motes: [[14, 62, 0.45, 12], [20, 50, 0.4, 10], [25, 66, 0.5, 13]] },
  { layer: 'floor-3', delay: -10, motes: [[12, 62, 0.4, 11], [18, 52, 0.5, 13], [24, 68, 0.4, 10]] },
];

export const HERO_BIRD_TRIP_MS = 26000;
export const HERO_BIRD_RETURN_AT = 0.62;
export const HERO_BIRDS_RETURN_MS = 900;

export const HERO_BIRDS = [
  { x: 44, y: 27.2, width: 2.3, delay: 0 },
  { x: 46.7, y: 30.4, width: 2.1, delay: 380 },
];

export const HERO_STARTLED_BIRDS = [
  { x: 41, y: 10, flyX: -1700, flyY: -500, delay: 60, desktopOnly: true },
  { x: 45, y: 9, flyX: -1100, flyY: -900, delay: 0 },
  { x: 50, y: 7, flyX: -500, flyY: -1050, delay: 90, desktopOnly: true },
  { x: 58, y: 4, flyX: 450, flyY: -950, delay: 30 },
  { x: 65, y: 6, flyX: 1200, flyY: -850, delay: 0 },
  { x: 72, y: 9, flyX: 1700, flyY: -450, delay: 110, desktopOnly: true },
];

// Bulbs that glow on and off, measured from the renders. Neighbours in a list take turns.
export const HERO_LIGHTS: { layer: HouseLayer['name']; bulbs: [x: number, y: number][] }[] = [
  // Side wall
  { layer: 'floor-1', bulbs: [[94.2, 32.7], [94.2, 36.7], [95.4, 39.1], [94.1, 40.6], [95.5, 42.9], [93.9, 44.5], [92.3, 46.4], [95.5, 46.8], [93.8, 48.4], [95.5, 50.8], [93.7, 52.4], [95.4, 54.7], [93.6, 60.3], [92.8, 61]] },
  { layer: 'floor-2', bulbs: [[95.9, 29.2], [95.1, 30.1], [97.1, 31.4], [96.1, 32.6], [95, 33.8], [95, 37.5], [96.4, 43.1], [94.6, 48.6], [96.4, 50.5], [97.5, 52.7], [97.7, 63.5], [94.6, 66.9], [97.5, 71], [94.8, 73.7]] },
  { layer: 'floor-3', bulbs: [[95.2, 52.2], [94.8, 52.5], [95.3, 55.2], [95.4, 58], [94.8, 58.7], [95.6, 60.9], [94.8, 61.8], [94.6, 64.9], [95.8, 66.7], [95.9, 69.8], [94.4, 71.1], [95.8, 72.9], [95.7, 76], [94.2, 77.3]] },
  // Eaves
  { layer: 'roof', bulbs: [[2.2, 80.3], [5.1, 75.5], [20.2, 50.1], [23.8, 46.3], [27.3, 42.4], [30.8, 39.2], [34.3, 36.1], [38, 32.7], [41.4, 34.7], [45, 38.8], [48.6, 42.6], [52.2, 46.7], [55.8, 51], [59.2, 55.3], [62.8, 59.6], [66.4, 63.9], [69.9, 68.7], [73.2, 75.3], [76.5, 81.6], [79.9, 88.2], [83.2, 95]] },
];
