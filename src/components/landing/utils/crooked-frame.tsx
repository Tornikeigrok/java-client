import type { CSSProperties } from 'react';
import { HERO_FRAME } from '../constants/landing-hero-constants';

const PART = 'absolute inset-0 bg-[url(/hero/frame.webp)] bg-size-[300%_100%]';

export function CrookedFrame({ startMs }: { startMs: number }) {
  const { x, y, width, ratio, nail, wall } = HERO_FRAME;
  const timing = { animationDelay: `${startMs}ms` };
  return (
    <div
      className='invisible absolute animate-frame-shown'
      style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, aspectRatio: ratio, ...timing }}
    >
      <div className={`${PART} bg-position-[0%_0]`} />
      <div
        className={`${PART} animate-frame-knock bg-position-[50%_0]`}
        style={{ ...timing, transformOrigin: nail, '--wall': wall.from, '--wall-flat': wall.to } as CSSProperties}
      />
      <div className={`${PART} bg-position-[100%_0]`} />
    </div>
  );
}
