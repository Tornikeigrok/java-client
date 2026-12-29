import { PHRASES, PHRASE_SCREENS, WALK } from '../constants/landing-phrases-constants';

const SCENES_END = (PHRASES.length - WALK.startsBeforeEnd) * PHRASE_SCREENS;

export const TIMELINE_SCREENS = SCENES_END + WALK.screens + WALK.overlapScreens;

export function locate(progress: number) {
  const screens = progress * TIMELINE_SCREENS;
  const position = Math.max(0, Math.min(screens, SCENES_END) / PHRASE_SCREENS);
  const scene = Math.min(PHRASES.length - 1, Math.floor(position));
  return { scene, local: position - scene, walk: Math.min(1, Math.max(0, (screens - SCENES_END) / WALK.screens)) };
}
