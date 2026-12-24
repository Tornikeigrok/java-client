// Copy + data for "An ordinary day, in order.": one day in the hero's house, played by scrolling.
import type { HouseLayer } from './landing-hero-constants';

export const DAY_HEADING = {
  eyebrow: 'Back inside the house',
  title: 'An ordinary day,',
  accent: 'in order.',
  aside: 'You won’t think about being organized. You’ll notice what stops happening.',
};

export type Sky = 'dawn' | 'day' | 'dusk' | 'night';
type Moment = {
  minutes: number;
  title: string;
  body: string;
  sky: Sky;
  // How dark the house is outside the lit rooms, 0 to 1.
  dark: number;
  lit: HouseLayer['name'][];
  // What the camera looks at, in % of the house, and how close: 1 is closest. Only the last moment shows the whole house.
  camera: { scale: number; x: number; y: number };
};

export const DAY_MOMENTS: Moment[] = [
  {
    minutes: 6 * 60 + 45,
    title: 'You’re dressed before the coffee’s ready.',
    body: 'Everything in the closet fits, and you can see all of it at once.',
    sky: 'dawn',
    dark: 0.62,
    lit: ['floor-3'],
    camera: { scale: 1, x: 33, y: 29 },
  },
  {
    minutes: 7 * 60 + 30,
    title: 'Every lunchbox has its lid.',
    body: 'Boxes and lids share one drawer, and the pantry shows you what’s running low.',
    sky: 'day',
    dark: 0.22,
    lit: ['floor-2'],
    camera: { scale: 1, x: 40, y: 52 },
  },
  {
    minutes: 13 * 60,
    title: 'Someone drops by. You just open the door.',
    body: 'No five-minute panic. The surfaces are clear because everything on them has somewhere else to be.',
    sky: 'day',
    dark: 0,
    lit: [],
    camera: { scale: 1, x: 74, y: 50 },
  },
  {
    minutes: 18 * 60 + 40,
    title: 'Ten minutes, and the day is put away.',
    body: 'Toys, mail and remotes each have a basket. Everyone in the house knows which.',
    sky: 'dusk',
    dark: 0.6,
    lit: ['floor-1', 'floor-2'],
    camera: { scale: 1, x: 47, y: 76 },
  },
  {
    minutes: 22 * 60 + 15,
    title: 'Nothing left on the list.',
    body: 'Lights out downstairs. Tomorrow already knows where everything is.',
    sky: 'night',
    dark: 1,
    lit: ['floor-3'],
    camera: { scale: 0.49, x: 44, y: 50 },
  },
];

// The inside of each floor, in % of the whole house: only this part lights up, never the outer walls.
export const DAY_ROOMS: { layer: HouseLayer['name']; clip: string }[] = [
  { layer: 'floor-1', clip: 'polygon(2% 60%, 83% 60%, 83% 100%, 2% 100%)' },
  { layer: 'floor-2', clip: 'polygon(4.8% 30%, 83% 30%, 83% 75%, 4.8% 75%)' },
  { layer: 'floor-3', clip: 'polygon(6.4% 0, 83% 0, 83% 50%, 6.4% 50%)' },
];

export const DAY_SKIES: Record<Sky, string> = {
  dawn: 'linear-gradient(#CBD3D8, #E9DCD0 45%, #F5DFC6)',
  day: 'linear-gradient(#DFE5DC, #EDEEE2 50%, #F4F0E5)',
  dusk: 'linear-gradient(#B7A5A6, #DDB197 48%, #F0CFA6)',
  night: 'linear-gradient(#10161C, #1C252B 55%, #2F3936)',
};

// One soft night cloud, as overlapping puffs: [cx, cy, rx, ry] in a 400 x 120 box.
export const CLOUD_PUFFS = [
  [120, 72, 120, 13],
  [168, 56, 84, 22],
  [205, 66, 110, 19],
  [246, 48, 70, 15],
  [290, 60, 108, 12],
  [232, 84, 92, 8],
  [70, 58, 58, 7],
];

// Where that cloud sits, how big and how faint. Phones keep to the sky under the copy.
export const CLOUD_SPOTS = [
  'top-[49%] left-[17%] w-44 opacity-70 lg:top-[21%] lg:left-[43.5%] lg:w-[17vw]',
  'top-[45%] left-[58%] w-32 -scale-x-100 opacity-40 lg:top-[12%] lg:left-[57%] lg:w-[12vw]',
  'hidden opacity-35 lg:top-[14%] lg:left-[82%] lg:block lg:w-[13vw]',
];

// The house goes to sleep from the bottom up: how long after the night scene starts each floor's lights go out.
export const LIGHTS_OUT_MS: Partial<Record<HouseLayer['name'], number>> = { 'floor-1': 500, 'floor-2': 1300 };
