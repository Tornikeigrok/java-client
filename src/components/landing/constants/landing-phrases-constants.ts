import { SERVICES } from './landing-body-constants';
import type { FigureName } from '../utils/stroke-figures';

export const PHRASES_HEADING = {
  eyebrow: 'After we leave',
  title: 'What order',
  accent: 'feels like.',
  aside: 'You won’t think about being organized. You’ll notice what stops happening.',
};

type Phrase = { figure: FigureName; said: string; now: string; service: (typeof SERVICES)[number] };

const [CLOSETS, KITCHEN, WHOLE_HOME] = SERVICES;

export const PHRASES: Phrase[] = [
  {
    figure: 'key',
    said: 'Where are my keys?',
    now: 'By the door, every time.',
    service: CLOSETS,
  },
  {
    figure: 'closet',
    said: 'I have nothing to wear.',
    now: 'Everything you own, in view.',
    service: CLOSETS,
  },
  {
    figure: 'pantry',
    said: 'Did we already buy rice?',
    now: 'You know before you shop.',
    service: KITCHEN,
  },
  {
    figure: 'doorway',
    said: 'People are coming over.',
    now: 'Every door can stay open.',
    service: WHOLE_HOME,
  },
];

export const PHRASE_SCREENS = 2.6;
export const WALK = { startsBeforeEnd: 0.36, screens: 2, overlapScreens: 0.8, arrivesAt: 0.94, light: '#FBFAF7' };
export const DOORS = { ajar: 0.8, open: 2.15, opens: [0.25, 0.95], depth: 0.5, color: '#1D2219' };
export const PHRASE_SETTLES_AT = 0.2;

type Span = [from: number, to: number];
type Act = { gather: Span; headStart: number; pour?: Span; turn?: Span; part?: Span; pass?: Span };

export const ACTS: Record<FigureName, Act> = {
  key: { gather: [0, 0.32], headStart: 0, turn: [0.42, 0.62], pass: [0.62, 1] },
  closet: { gather: [0, 0.32], headStart: 0, part: [0.48, 0.72], pass: [0.66, 1] },
  pantry: { gather: [0, 0.3], headStart: 0, pour: [0.26, 0.56], pass: [0.72, 1] },
  doorway: { gather: [0, 0.3], headStart: 0.3 },
};

export const STROKES = {
  count: { wide: 2600, narrow: 1200 },
  accentShare: 0.2,
  colors: { main: '#EFEBE0', accent: '#B4C692' },
  looseLength: 13,
  lineWidth: 1.25,
  looseAlpha: 0.5,
  ripple: 0.8,
  pourRipple: 3,
  follow: 9,
  maxPixels: 6_000_000,
  pointer: { radius: 130, push: 46, turn: 1.1 },
  frame: {
    wide: { left: 0.45, right: 0.965, top: 0.15, bottom: 0.93 },
    narrow: { left: 0.06, right: 0.94, top: 0.13, bottom: 0.365 },
  },
};
