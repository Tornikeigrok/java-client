import type { CSSProperties, ReactNode } from 'react';
import {
  DAWN_BEAMS,
  DAWN_BIRDS,
  DAWN_CUPS,
  DAWN_LIGHTS,
  DAWN_MOTES,
  EVENING_CANDLES,
  NIGHT_EAVE,
  NIGHT_LIGHTS_MS,
  NIGHT_SPARKLES,
  NIGHT_STARS,
  NIGHT_STARS_MS,
  STEAM_PUFFS,
} from '../constants/landing-day-scenes-constants';
import { HERO_FIRE, HERO_HOUSE, HERO_LIGHTS, type HouseLayer } from '../constants/landing-hero-constants';
import { Fire } from './fire';
import { stringLights, type Bulb } from './string-lights';

// The box a floor's image fills, so things can be placed in % of that image.
const floorBox = (name: HouseLayer['name']): CSSProperties => {
  const floor = HERO_HOUSE.layers.find((layer) => layer.name === name)!;
  return { left: `${floor.left}%`, top: `${floor.top}%`, width: `${floor.width}%`, aspectRatio: `${floor.pxWidth} / ${floor.pxHeight}` };
};
const BEDROOM = floorBox('floor-3');
const LIVING_ROOM = floorBox(HERO_FIRE.layer);

const BULB = 'clamp(0.7px, 0.1vw, 0.17rem)';
const LIGHTS = DAWN_LIGHTS.flatMap((bulbs, i) => [stringLights(bulbs, 0, BULB, -0.9 * i), stringLights(bulbs, 1, BULB, -0.9 * i)]);

const STEAM = 'radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0.45) 55%, transparent)';
const MOTE = 'radial-gradient(closest-side, #fffdf2 30%, rgba(255,214,130,0.7) 50%, transparent)';

// Things that belong to one moment of the day. Fades with it and pauses everything inside once it has passed; content-visibility stops it off screen.
// Hidden, not just transparent, once faded: otherwise the browser repaints every scene at each new size while the night camera zooms.
// They leave quickly for the same reason.
function SceneDetails({ active, delay = 0, children }: { active: boolean; delay?: number; children: ReactNode }) {
  return (
    <div
      data-scene={active}
      className={`pointer-events-none absolute inset-x-0 -top-[15%] bottom-0 transition-[opacity,visibility] ease-[cubic-bezier(0.45,0,0.2,1)] [content-visibility:auto] ${
        active ? 'duration-[1400ms]' : 'invisible opacity-0 duration-300 [&_*]:[animation-play-state:paused]!'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
      aria-hidden='true'
    >
      {/* Back to the house's own box: the wrapper starts 15% higher, to leave room for the sky. */}
      <div className='absolute inset-x-0 bottom-0' style={{ top: `${(15 / 115) * 100}%` }}>
        {children}
      </div>
    </div>
  );
}

// Behind the house: a small flock leaves from behind the roof and crosses the sky.
export function DawnBirds({ active }: { active: boolean }) {
  return (
    <SceneDetails active={active}>
      <div className='absolute top-[7%] left-[38%] aspect-[2] w-[9%] animate-flock motion-reduce:hidden'>
        {DAWN_BIRDS.map(([x, y, size], i) => (
          <svg
            key={x}
            viewBox='0 0 40 16'
            className='absolute animate-flap'
            style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, animationDelay: `${-0.23 * i}s`, animationDuration: `${0.75 + 0.06 * i}s` }}
          >
            <path d='M1 5 C8 1 15 3 20 11 C25 3 32 1 39 5 C32 4 26 7 20 15 C14 7 8 4 1 5 Z' fill='#4A4F58' />
          </svg>
        ))}
      </div>
    </SceneDetails>
  );
}

// In the lit room: sunlight through the window with dust drifting in it, steam off the morning cups, and the string lights.
export function DawnRoom({ active }: { active: boolean }) {
  return (
    <SceneDetails active={active}>
      <div className='absolute' style={BEDROOM}>
        {DAWN_BEAMS.map(({ box: [left, top, width, height], clip, seconds }) => (
          <div
            key={clip}
            // The blur softens the outline of the clipped shape inside; it never changes, only the opacity does.
            className='absolute blur-[max(2px,0.3vw)] motion-safe:animate-sunbeam'
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, animationDuration: `${seconds}s` }}
          >
            <div className='size-full bg-[linear-gradient(100deg,rgba(255,240,200,0.5),rgba(255,232,184,0.5)_45%,transparent_95%)]' style={{ clipPath: clip }} />
          </div>
        ))}
        <div className='absolute inset-0 motion-reduce:hidden'>
          {DAWN_MOTES.map(([x, y, size, seconds], i) => (
            <div
              key={x}
              className='absolute aspect-square animate-mote'
              style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, backgroundImage: MOTE, animationDuration: `${seconds}s`, animationDelay: `${-1.7 * i}s` }}
            />
          ))}
          {LIGHTS.map((style, i) => (
            <div key={i} className='absolute animate-twinkle' style={style} />
          ))}
          {DAWN_CUPS.map(([x, y], cup) =>
            Array.from({ length: STEAM_PUFFS }, (_, i) => (
              <div
                key={`${cup}-${i}`}
                className='absolute aspect-[0.6] w-[1.5%] -translate-x-1/2 -translate-y-[80%] animate-steam'
                style={{ left: `${x}%`, top: `${y}%`, backgroundImage: STEAM, animationDelay: `${-(4 / STEAM_PUFFS) * i - cup}s` }}
              />
            )),
          )}
        </div>
      </div>
    </SceneDetails>
  );
}

const TREE_LIGHTS = HERO_LIGHTS.filter((string) => string.layer === 'floor-1' && !string.outdoor).flatMap(({ bulbs }) => [stringLights(bulbs, 0, BULB), stringLights(bulbs, 1, BULB)]);

const CANDLE = 'radial-gradient(closest-side, rgba(255,232,170,0.95), rgba(255,176,80,0.4) 32%, rgba(255,160,70,0.14) 65%, transparent)';
const FIRELIGHT = 'radial-gradient(closest-side, rgba(255,140,60,0.34), rgba(255,140,60,0.15) 50%, transparent)';

// Evening: the hero's fire, its light moving over the room, candles on both floors and the tree.
export function EveningDetails({ active }: { active: boolean }) {
  return (
    <SceneDetails active={active}>
      <div className='motion-reduce:hidden'>
        <div className='absolute' style={LIVING_ROOM}>
          {/* Stops at the walls of the room. */}
          <div className='absolute top-[14%] right-[20%] bottom-[8%] left-[8%] overflow-hidden'>
            <div className='absolute top-[2%] left-[34%] h-[130%] w-[100%] animate-flicker [animation-duration:4.3s]' style={{ backgroundImage: FIRELIGHT }} />
          </div>
          <Fire />
          {TREE_LIGHTS.map((style, i) => (
            <div key={i} className='absolute animate-twinkle' style={style} />
          ))}
        </div>
        {EVENING_CANDLES.map(({ layer, flames }) => (
          <div key={layer} className='absolute' style={floorBox(layer)}>
            {flames.map(([x, y], i) => (
              <div key={x} className='absolute aspect-square w-[3.4%] -translate-1/2' style={{ left: `${x}%`, top: `${y}%` }}>
                <div className='size-full animate-flicker' style={{ backgroundImage: CANDLE, animationDuration: `${1.9 + 0.37 * i}s`, animationDelay: `${-0.8 * i}s` }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </SceneDetails>
  );
}

// The night camera stands back at about half size, so these bulbs are drawn twice as big.
const NIGHT_STRINGS: { layer: HouseLayer['name']; bulbs: Bulb[] }[] = [
  ...HERO_LIGHTS.filter((string) => string.outdoor && string.layer !== 'roof'),
  { layer: 'roof', bulbs: NIGHT_EAVE },
  ...DAWN_LIGHTS.map((bulbs) => ({ layer: 'floor-3' as const, bulbs })),
];
const NIGHT_LIGHTS = NIGHT_STRINGS.map(({ layer, bulbs }, i) => ({
  layer,
  halves: ([0, 1] as const).map((half) => stringLights(bulbs, half, 'min(max(0.1375rem, 0.145vw), 0.35vw)', -0.7 * i)),
}));

// Night: once the rooms downstairs are dark, the lights outside and in the bedroom come up.
export function NightLights({ active }: { active: boolean }) {
  return (
    <SceneDetails active={active} delay={active ? NIGHT_LIGHTS_MS : 0}>
      {NIGHT_LIGHTS.map(({ layer, halves }, i) => (
        <div key={i} className='absolute motion-reduce:hidden' style={floorBox(layer)}>
          {halves.map((style, half) => (
            <div key={half} className='absolute animate-twinkle' style={style} />
          ))}
        </div>
      ))}
    </SceneDetails>
  );
}

const STARS = NIGHT_STARS.map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, rgba(240,243,235,0.85) ${r * 0.6}px, transparent ${r * 1.6}px)`).join(', ');
const SPARKLE = 'radial-gradient(closest-side, #fff 14%, rgba(226,232,240,0.4) 34%, transparent)';

// The night sky, behind the house: still stars painted once, a few that twinkle, and now and then a shooting star.
export function NightSky({ active }: { active: boolean }) {
  return (
    <SceneDetails active={active} delay={active ? NIGHT_STARS_MS : 0}>
      <div className='absolute inset-0' style={{ backgroundImage: STARS }} />
      <div className='absolute inset-0 motion-reduce:hidden'>
        {NIGHT_SPARKLES.map(([x, y, seconds]) => (
          <div key={x} className='absolute size-2 animate-twinkle' style={{ left: `${x}%`, top: `${y}%`, backgroundImage: SPARKLE, animationDuration: `${seconds}s` }} />
        ))}
        <div className='absolute top-[12%] left-[74%] w-[24%] rotate-[166deg] lg:left-[39%] lg:w-[10%]'>
          <div className='h-0.5 origin-right animate-shooting-star rounded-full bg-linear-to-r from-transparent to-white' />
        </div>
      </div>
    </SceneDetails>
  );
}
