// Data for the small animated details in "An ordinary day" (utils/day-scenes.tsx). Kept apart from landing-day-constants so
// it loads together with them, on demand, and stays out of the initial bundle.
import type { Bulb } from '../utils/string-lights';
import type { HouseLayer } from './landing-hero-constants';

// The first moment only (6:45 am). Everything below is in % of the top floor's image, measured from the render.
// Sunlight from each window pane: the box it fills [left, top, width, height], its outline in that box, and its rhythm.
export const DAWN_BEAMS: { box: [number, number, number, number]; clip: string; seconds: number }[] = [
  { box: [6.7, 48, 23, 37], clip: 'polygon(0 8%, 12% 2%, 100% 62%, 100% 100%, 60% 100%, 0 88%)', seconds: 7 },
  { box: [10, 45, 20.6, 38], clip: 'polygon(0 9%, 17% 2%, 100% 48%, 100% 100%, 60% 100%, 0 86%)', seconds: 9 },
];

// Dust in that light: [x, y, size, seconds for one drift].
export const DAWN_MOTES: [number, number, number, number][] = [
  [9, 62, 0.41, 9], [11.5, 54, 0.54, 11], [13.5, 70, 0.35, 8], [15.5, 59, 0.57, 12], [17.2, 75, 0.41, 10],
  [19, 65, 0.49, 9], [21.4, 56, 0.38, 11], [23.6, 71, 0.54, 13], [25.8, 62, 0.41, 10], [28, 74, 0.46, 12],
];

// The rims of the two cups: on the nightstand and on the breakfast tray.
export const DAWN_CUPS: [number, number][] = [[47.8, 62], [60.1, 64.6]];
export const STEAM_PUFFS = 5;

// Over the bed, over the closet, and the little tree. Neighbours take turns.
export const DAWN_LIGHTS: Bulb[][] = [
  [[45.5, 29.4], [46.1, 30.5], [46.8, 31.5], [47.6, 32], [48.4, 32.3], [49.2, 32], [49.9, 31.5], [50.6, 30.6], [51.2, 29.4], [51.8, 29.2], [52.4, 30.5], [53.1, 31.6], [53.9, 32.4], [54.6, 32.9], [55.4, 32.9], [56.2, 32.5], [56.9, 31.8], [57.6, 30.8], [58.2, 29.6], [58.7, 30.5], [59.4, 31.7], [60.1, 32.7], [60.8, 33.3], [61.6, 33.6], [62.4, 33.4], [63.2, 32.9], [63.9, 32.1], [64.6, 31], [65.1, 30.3], [65.7, 31.7], [66.4, 32.8]],
  [[19.4, 35.5], [20.3, 34.9], [21.6, 35], [23, 35.1], [24, 35.3], [25.4, 34.6], [26.3, 34.7], [27.1, 34.7], [28.6, 34.9], [29.5, 35], [30.3, 35.2]],
  [[41, 76.4], [42.5, 66], [42.1, 71.2], [43.7, 63], [42.4, 74.7], [43.9, 67.1], [43.6, 70.2], [44.8, 70.4], [44.1, 73.8], [44.7, 76.9]],
];

// The flock, in % of its own box: [x, y, size].
export const DAWN_BIRDS: [number, number, number][] = [[0, 42, 17], [19, 18, 14], [27, 62, 15], [47, 4, 12], [55, 74, 13]];

// Evening (6:40 pm). Candle flames, in % of their floor's image.
export const EVENING_CANDLES: { layer: HouseLayer['name']; flames: [number, number][] }[] = [
  { layer: 'floor-1', flames: [[47.85, 65.4], [63.5, 35.5], [73.65, 36]] },
  { layer: 'floor-2', flames: [[54.4, 60.3], [54.95, 58.8], [55.5, 61.1]] },
];

// Night (10:15 pm). Once the rooms downstairs have gone dark (LIGHTS_OUT_MS), the other lights and the stars come on.
export const NIGHT_LIGHTS_MS = 2000;
export const NIGHT_STARS_MS = 2400;

// The icicle lights on the roof's side edge. The ones along the front hang behind the lit bedroom at this hour.
export const NIGHT_EAVE: Bulb[] = [[84.2, 94.6], [85.5, 92.9], [86.7, 91.2], [88.0, 89.6], [89.3, 87.9], [90.5, 86.2], [91.8, 84.5], [93.1, 82.8], [94.4, 81.2], [95.6, 79.5], [96.9, 77.8], [98.2, 76.1]];

// [x, y, radius in px], x and y in % of the panel. They keep clear of the copy on desktop.
export const NIGHT_STARS: [number, number, number][] = [
  [45.4, 36, 0.8], [45.4, 53.4, 0.6], [62.5, 49.8, 0.6], [44.9, 11.4, 1.1], [79.7, 43.9, 0.6], [59.2, 26.4, 0.8], [64.8, 39.3, 0.6], [8.1, 5.1, 0.6], [20.8, 16.8, 0.8], [50, 42.1, 0.8], [54.9, 58, 0.6], [69.9, 21.6, 0.6], [51.2, 4.8, 1.1], [75.6, 26.6, 0.8], [83.3, 3, 0.6], [91, 6.1, 0.8], [96.1, 26.4, 0.6], [56.4, 14.7, 0.8], [34.3, 21.4, 0.6], [94.6, 47.7, 0.6], [42.2, 25.6, 0.8], [79.1, 20.9, 0.6], [30.4, 7.3, 0.6],
  [61.7, 10.5, 1.1], [85.2, 13.8, 0.6], [88.9, 32, 1.1], [8.6, 16.5, 1.1], [15.1, 7.3, 0.8], [54.4, 46.5, 0.6], [78.2, 57, 0.8], [68.6, 30, 0.8], [74, 4.8, 1.1], [37.3, 11.5, 1.1], [88.9, 41.9, 0.8], [49.8, 17.2, 0.8], [65.9, 14.7, 0.8], [22.1, 10.9, 0.8], [70.3, 59.1, 0.8], [80.9, 9.7, 0.8], [28.4, 15.6, 0.8], [66.5, 45.3, 1.1], [71.3, 10.7, 0.8], [91.5, 18.5, 0.6], [18.6, 22.8, 0.6], [47.2, 62, 1.1], [83, 36, 0.8],
];
// The few that twinkle: [x, y, seconds].
export const NIGHT_SPARKLES: [number, number, number][] = [[47, 17, 3.1], [55, 31, 4.3], [66, 15.5, 3.7], [79, 19, 5.1], [91, 16, 3.4], [95, 37, 4.6], [33, 17, 4.9], [44, 45, 3.9]];
