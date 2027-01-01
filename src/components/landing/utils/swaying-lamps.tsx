import type { CSSProperties } from 'react';
import { HERO_LAMPS } from '../constants/landing-hero-constants';

const SPRITE = 'absolute bg-[url(/hero/lamps.webp)]';

export function SwayingLamps({ startMs }: { startMs: number }) {
  const { x, y, width, ratio, hook, swings } = HERO_LAMPS;
  return (
    <div
      className='invisible absolute animate-lamps-shown'
      style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, aspectRatio: ratio, animationDelay: `${startMs}ms` }}
    >
      <div className={`${SPRITE} inset-0 bg-size-[100%_200%]`} />
      {swings.map(({ sway, delay }, i) => (
        <div
          key={sway}
          className={`${SPRITE} inset-y-0 w-1/3 animate-lamp-sway bg-size-[300%_200%]`}
          style={
            {
              left: `${(i * 100) / 3}%`,
              backgroundPosition: `${i * 50}% 100%`,
              transformOrigin: hook,
              '--sway': `${sway}deg`,
              animationDelay: `${startMs + delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
