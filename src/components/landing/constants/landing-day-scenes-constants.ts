// Data for the small animated details in "An ordinary day" (utils/day-scenes.tsx). Kept apart from landing-day-constants so
// it loads together with them, on demand, and stays out of the initial bundle.
import type { Mote } from '../utils/motes';
import type { Bulb } from '../utils/string-lights';
import type { HouseLayer } from './landing-hero-constants';

// The first moment only (6:45 am). Everything below is in % of the top floor's image, measured from the render.
// Sunlight from each window pane: the box it fills [left, top, width, height], its outline in that box, and its rhythm.
export const DAWN_BEAMS: { box: [number, number, number, number]; clip: string; seconds: number }[] = [
  { box: [6.7, 44.5, 23, 34.3], clip: 'polygon(0 8%, 12% 2%, 100% 62%, 100% 100%, 60% 100%, 0 88%)', seconds: 7 },
  { box: [10, 41.7, 20.6, 35.2], clip: 'polygon(0 9%, 17% 2%, 100% 48%, 100% 100%, 60% 100%, 0 86%)', seconds: 9 },
];

// Dust in that light: [x, y, size, seconds for one drift].
export const DAWN_MOTES: Mote[] = [
  [9, 57.5, 0.41, 9], [11.5, 50.1, 0.54, 11], [13.5, 64.9, 0.35, 8], [15.5, 54.7, 0.57, 12], [17.2, 69.5, 0.41, 10],
  [19, 60.3, 0.49, 9], [21.4, 51.9, 0.38, 11], [23.6, 65.8, 0.54, 13], [25.8, 57.5, 0.41, 10], [28, 68.6, 0.46, 12],
];

// The rims of the two cups: on the nightstand and on the breakfast tray.
export const DAWN_CUPS: [number, number][] = [[47.8, 57.5], [60.1, 59.9]];
export const STEAM_PUFFS = 5;

// Over the bed and over the closet. Neighbours take turns.
export const DAWN_LIGHTS: Bulb[][] = [
  [[45.5, 27.3], [46.1, 28.3], [46.8, 29.2], [47.6, 29.7], [48.4, 29.9], [49.2, 29.7], [49.9, 29.2], [50.6, 28.4], [51.2, 27.3], [51.8, 27.1], [52.4, 28.3], [53.1, 29.3], [53.9, 30], [54.6, 30.5], [55.4, 30.5], [56.2, 30.1], [56.9, 29.5], [57.6, 28.6], [58.2, 27.4], [58.7, 28.3], [59.4, 29.4], [60.1, 30.3], [60.8, 30.9], [61.6, 31.2], [62.4, 31], [63.2, 30.5], [63.9, 29.8], [64.6, 28.7], [65.1, 28.1], [65.7, 29.4], [66.4, 30.4]],
  [[19.4, 32.9], [20.3, 32.4], [21.6, 32.4], [23, 32.5], [24, 32.7], [25.4, 32.1], [26.3, 32.2], [27.1, 32.2], [28.6, 32.4], [29.5, 32.4], [30.3, 32.6]],
];

// The flock, in % of its own box: [x, y, size].
export const DAWN_BIRDS: [number, number, number][] = [[0, 42, 17], [19, 18, 14], [27, 62, 15], [47, 4, 12], [55, 74, 13]];

// Evening (6:40 pm). Candle flames, in % of their floor's image.
export const EVENING_CANDLES: { layer: HouseLayer['name']; flames: [number, number][] }[] = [
  { layer: 'floor-1', flames: [[47.85, 65.4], [63.5, 35.5], [73.65, 36]] },
  { layer: 'floor-2', flames: [[54.4, 56.2], [54.95, 54.8], [55.5, 56.9]] },
];

// Night (10:15 pm). Once the rooms downstairs have gone dark, the other lights and the stars come on.
export const NIGHT_LIGHTS_MS = 2000;
export const NIGHT_STARS_MS = 2400;

// The lights along the roof's side edge. The ones along the front hang behind the lit bedroom at this hour.
export const NIGHT_EAVE: Bulb[] = [[84.2, 94.6], [85.5, 92.9], [86.7, 91.2], [88.0, 89.6], [89.3, 87.9], [90.5, 86.2], [91.8, 84.5], [93.1, 82.8], [94.4, 81.2], [95.6, 79.5], [96.9, 77.8], [98.2, 76.1]];

// [x, y, radius in px], x and y in % of the panel. They keep clear of the copy on desktop.
export const NIGHT_STARS: [number, number, number][] = [
  [45.4, 36, 0.8], [45.4, 53.4, 0.6], [62.5, 49.8, 0.6], [44.9, 11.4, 1.1], [79.7, 43.9, 0.6], [59.2, 26.4, 0.8], [64.8, 39.3, 0.6], [8.1, 5.1, 0.6], [20.8, 16.8, 0.8], [50, 42.1, 0.8], [54.9, 58, 0.6], [69.9, 21.6, 0.6], [51.2, 4.8, 1.1], [75.6, 26.6, 0.8], [83.3, 3, 0.6], [91, 6.1, 0.8], [96.1, 26.4, 0.6], [56.4, 14.7, 0.8], [34.3, 21.4, 0.6], [94.6, 47.7, 0.6], [42.2, 25.6, 0.8], [79.1, 20.9, 0.6], [30.4, 7.3, 0.6],
  [61.7, 10.5, 1.1], [85.2, 13.8, 0.6], [88.9, 32, 1.1], [8.6, 16.5, 1.1], [15.1, 7.3, 0.8], [54.4, 46.5, 0.6], [78.2, 57, 0.8], [68.6, 30, 0.8], [74, 4.8, 1.1], [37.3, 11.5, 1.1], [88.9, 41.9, 0.8], [49.8, 17.2, 0.8], [65.9, 14.7, 0.8], [22.1, 10.9, 0.8], [70.3, 59.1, 0.8], [80.9, 9.7, 0.8], [28.4, 15.6, 0.8], [66.5, 45.3, 1.1], [71.3, 10.7, 0.8], [91.5, 18.5, 0.6], [18.6, 22.8, 0.6], [47.2, 62, 1.1], [83, 36, 0.8],
];
// The few that twinkle: [x, y, seconds].
export const NIGHT_SPARKLES: [number, number, number][] = [[47, 17, 3.1], [55, 31, 4.3], [66, 15.5, 3.7], [79, 19, 5.1], [91, 16, 3.4], [95, 37, 4.6], [33, 17, 4.9], [44, 45, 3.9]];
