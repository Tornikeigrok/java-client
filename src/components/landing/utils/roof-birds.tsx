import type { CSSProperties } from 'react';
import {
  HERO_BIRD_RETURN_AT,
  HERO_BIRD_TRIP_MS,
  HERO_BIRDS,
  HERO_BIRDS_RETURN_MS,
  HERO_STARTLED_BIRDS,
} from '../constants/landing-hero-constants';

const FIRST_TRIP_MS = HERO_BIRDS_RETURN_MS - HERO_BIRD_RETURN_AT * HERO_BIRD_TRIP_MS;
const STARTLED_FLAP = { animationIterationCount: 20 };

function FlyingBird({ flap }: { flap?: CSSProperties }) {
  return (
    <>
      <svg viewBox='0 0 48 40' className='absolute size-full origin-[58%_52%] animate-bird-flap' style={flap}>
        <path d='M22 19C20 9 27 2 37 1C38 9 35 17 30 21Z' fill='#33464F' />
      </svg>
      <svg viewBox='0 0 48 40' className='absolute size-full'>
        <path d='M34 20L47 17L46 24L34 25Z' fill='#33464F' />
        <path d='M5 20C6 14 13 13 18 16C26 17 33 18 37 22C33 27 22 29 14 27C8 26 5 24 5 20Z' fill='#4E6A76' />
        <path d='M6 22C12 24 20 25 28 26C20 29 8 28 6 22Z' fill='#F0DFC6' />
        <path d='M6 18L0 20.5L6 22Z' fill='#E0A04A' />
        <circle cx='10' cy='18.5' r='1.4' fill='#1C1A17' />
      </svg>
      <svg viewBox='0 0 48 40' className='absolute size-full origin-[46%_50%] animate-bird-flap' style={flap}>
        <path d='M18 19C14 9 18 2 27 0C32 8 31 16 27 21Z' fill='#5F7E8B' />
      </svg>
    </>
  );
}

function Bird({ x, y, width, delay }: (typeof HERO_BIRDS)[number]) {
  const timing = { animationDelay: `${FIRST_TRIP_MS + delay}ms` };
  return (
    <div data-bird className='absolute aspect-[1.2] -translate-x-1/2 -translate-y-full' style={{ left: `${x}%`, top: `${y}%`, width: `${width}%` }}>
      <div className='size-full animate-bird-trip' style={timing}>
        <div className='absolute inset-0 animate-bird-perched' style={timing}>
          <svg viewBox='0 0 48 40' className='size-full origin-bottom animate-bird-hop' style={{ animationDelay: `${-2.3 * delay}ms` }}>
            <path d='M30 25L46 30L44 33L29 30Z' fill='#33464F' />
            <path d='M19 34V39M25 34V39' stroke='#8A5A3C' strokeWidth='1.5' />
            <path d='M6 13C6 6 12 3 17 5C22 7 22 12 26 15C32 18 36 23 35 28C33 34 25 36 18 34C10 31 9 24 9 18Z' fill='#4E6A76' />
            <path d='M8 17C12 17 14 21 18 25C22 29 24 33 22 34.5C14 35 9 27 8 17Z' fill='#F0DFC6' />
            <path d='M17 17C25 16 34 22 39 30C30 31 20 28 17 17Z' fill='#33464F' />
            <path d='M7 11L0 13.5L7 15Z' fill='#E0A04A' />
            <circle cx='12' cy='11' r='1.6' fill='#1C1A17' />
          </svg>
        </div>
        <div className='absolute inset-0 animate-bird-flying' style={timing}>
          <FlyingBird />
        </div>
      </div>
    </div>
  );
}

export function RoofBirds() {
  return HERO_BIRDS.map((bird) => <Bird key={bird.x} {...bird} />);
}

export function StartledBirds({ startMs }: { startMs: number }) {
  return (
    <div className='pointer-events-none absolute inset-0 motion-reduce:hidden' aria-hidden='true'>
      {HERO_STARTLED_BIRDS.map(({ x, y, flyX, flyY, delay, desktopOnly }) => (
        <div
          key={x}
          className={`absolute aspect-[1.2] w-[2.2%] -translate-1/2 animate-bird-startle opacity-0 ${desktopOnly ? 'hidden lg:block' : ''}`}
          style={{ left: `${x}%`, top: `${y}%`, '--fly-x': `${flyX}%`, '--fly-y': `${flyY}%`, animationDelay: `${startMs + delay}ms` } as CSSProperties}
        >
          <div className={`absolute inset-0 ${flyX > 0 ? '-scale-x-100' : ''}`}>
            <FlyingBird flap={STARTLED_FLAP} />
          </div>
        </div>
      ))}
    </div>
  );
}
