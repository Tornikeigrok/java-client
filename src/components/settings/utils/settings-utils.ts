import { SETTINGS_STAGGER_MS } from '../constants/settings-constants';

export const enter = (step: number) => ({ animationDelay: `${step * SETTINGS_STAGGER_MS}ms` });
