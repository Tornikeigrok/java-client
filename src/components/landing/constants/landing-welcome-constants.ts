import type { Variants } from 'motion/react';
import { FADE_UP } from './landing-body-constants';

export const WELCOME = {
  eyebrow: 'Before we arrive',
  title: 'No need to',
  accent: 'tidy up first.',
  body: 'Leave everything just as it is. Seeing how you really live is how a home organizer makes it work for you.',
};

export const WELCOME_SKIPS = [
  { chore: 'throw things out', promise: 'Nothing leaves without your OK. We sort it with you, and you decide what stays.' },
  { chore: 'buy bins and boxes', promise: 'We start with the ones you already have.' },
  { chore: 'explain it all twice', promise: 'Same organizer, every visit. A familiar face who already knows your home.' },
];

export const WELCOME_LAST = { title: 'Just open the door.', text: 'That’s the whole list.' };

export const SKIP_LIST = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18 } },
} satisfies Variants;

export const SKIP_ROW = {
  hidden: FADE_UP.hidden,
  show: { ...FADE_UP.show, transition: { ...FADE_UP.show.transition, delayChildren: 0.5 } },
} satisfies Variants;
