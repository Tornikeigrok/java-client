import { POINTS_COPY, SETTINGS_STAGGER_MS } from '../constants/settings-constants';
import type { Points } from '../hooks/use-points';

export const enter = (step: number) => ({ animationDelay: `${step * SETTINGS_STAGGER_MS}ms` });

export function pointsHeadline({ points, pointsPerVisit, freeVisitAt }: Pick<Points, 'points' | 'pointsPerVisit' | 'freeVisitAt'>) {
  const visitsLeft = Math.ceil((freeVisitAt - points) / pointsPerVisit);
  if (visitsLeft <= 0) return POINTS_COPY.free;
  return visitsLeft === 1 ? POINTS_COPY.almost : POINTS_COPY.left(visitsLeft);
}
