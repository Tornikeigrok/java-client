import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { CrookedFrame } from './utils/crooked-frame';
import { Fire } from './utils/fire';
import { FloorMarks } from './utils/floor-marks';
import { Motes } from './utils/motes';
import { RoofBirds, StartledBirds } from './utils/roof-birds';
import { SantaSleigh } from './utils/santa-sleigh';
import { stringLights } from './utils/string-lights';
import { SwayingLamps } from './utils/swaying-lamps';
import {
  HERO_CALLOUT_STAGGER_MS,
  HERO_CALLOUTS,
  HERO_CALLOUTS_IN_MS,
  HERO_CLOSING_IN_MS,
  HERO_CLOSING_LIGHT,
  HERO_FLOOR_NOTES,
  HERO_FRAME,
  HERO_CTA,
  HERO_DETAILS_IN_MS,
  HERO_DIM,
  HERO_DUST,
  HERO_EYEBROW,
  HERO_FIRE,
  HERO_HOUSE,
  HERO_IN_VIEW,
  HERO_LAMPS,
  HERO_LAND_AFTER_MS,
  HERO_LEAVES,
  HERO_LIGHTS,
  HERO_MARK_IN_MS,
  HERO_MARK_LIT_AFTER_MS,
  HERO_MARK_STAGGER_MS,
  HERO_PERKS,
  HERO_PERKS_LABEL,
  HERO_SCOPE,
  HERO_SCOPE_MOBILE,
  HERO_SLEIGH_IN_MS,
  HERO_SMOKE,
  HERO_SNOW_ENABLED,
  HERO_SNOW_IN_MS,
  HERO_SNOW_SHEETS,
  HERO_STAGGER_MS,
  HERO_SUBTEXT,
  HERO_SUNLIGHT,
  HERO_TAGLINE,
  HERO_TOUR,
  HERO_TOUR_IN_MS,
  HERO_TOUR_MEDIA,
  HERO_TOUR_STEP_MS,
  type FloorNote,
  type HouseLayer as HouseLayerData,
  type SnowSheet,
} from './constants/landing-hero-constants';

const enter = (step: number) => ({ animationDelay: `${step * HERO_STAGGER_MS}ms` });

// Faint drafting grid behind the house, fading out at the edges.
const GRID_STYLE = {
  backgroundImage:
    'linear-gradient(to right, rgba(28,26,23,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,26,23,0.06) 1px, transparent 1px)',
  backgroundSize: '3.5rem 3.5rem',
  maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 75%)',
};

function Callout({ label, x, y, active }: { label: string; x: number; y: number; active: boolean }) {
  return (
    <div
      className={`pointer-events-none absolute -left-10 flex -translate-y-1/2 items-center transition-opacity duration-500 ${active ? 'opacity-0' : ''}`}
      style={{ top: `${y}%`, width: `calc(${x}% + 2.75rem)` }}
      aria-hidden='true'
    >
      {/* Solid pill so the label reads over vines and busy rooms alike. */}
      <span className='rounded-full bg-[#FBFAF7] px-3 py-1.5 text-[14px] leading-none font-medium whitespace-nowrap text-[#1C1A17] shadow-[0_2px_10px_rgba(28,26,23,0.12)]'>
        {label}
      </span>
      <span className='h-px flex-1 bg-[#1C1A17]/80' />
      <span className='size-2 shrink-0 rounded-full bg-[#1C1A17] ring-[3px] ring-[#FBFAF7]' />
    </div>
  );
}

const srcSet = (name: string, widths: number[], ext: 'avif' | 'webp') =>
  widths.map((w) => `/hero/${name}-${w}.${ext} ${w}w`).join(', ');

// The stacked box is 7/12 of the max-w-7xl card plus its right padding on desktop (~716px) and full width below lg; each layer is a share of it.
const layerSizes = (share: number) =>
  `(min-width: 1512px) min(${(0.476 * share).toFixed(1)}vw, ${Math.round(10 * share)}px), (min-width: 1280px) ${Math.round(7.2 * share)}px, (min-width: 1024px) ${(0.55 * share).toFixed(1)}vw, ${share}vw`;

// Shared by a floor and its note so both slide out together.
const STEP_MOTION =
  'motion-safe:transition-[translate] motion-safe:duration-[500ms] motion-safe:ease-[cubic-bezier(0.45,0,0.2,1)]';
const stepVars = (layer: HouseLayerData) => ({ '--step-x': layer.step.x, '--step-y': layer.step.y }) as CSSProperties;

function LayerImage({ layer, className = '', style }: { layer: HouseLayerData; className?: string; style?: CSSProperties }) {
  return (
    <picture>
      <source type='image/avif' srcSet={srcSet(layer.name, layer.widths, 'avif')} sizes={layerSizes(layer.width)} />
      <source type='image/webp' srcSet={srcSet(layer.name, layer.widths, 'webp')} sizes={layerSizes(layer.width)} />
      {/* Above the fold: eager + high priority. */}
      <img
        src={`/hero/${layer.name}-${layer.widths[1]}.webp`}
        alt=''
        width={layer.pxWidth}
        height={layer.pxHeight}
        fetchPriority='high'
        draggable={false}
        className={`absolute h-auto select-none ${className}`}
        style={{ left: `${layer.left}%`, top: `${layer.top}%`, width: `${layer.width}%`, maskImage: layer.fade, maskComposite: layer.fade && 'intersect', ...style }}
      />
    </picture>
  );
}

const clipTo = (layer: HouseLayerData, outline: FloorNote['outline']) =>
  `polygon(${outline.map(([x, y]) => `${((x / layer.pxWidth) * 100).toFixed(2)}% ${((y / layer.pxHeight) * 100).toFixed(2)}%`).join(', ')})`;

function LitStorage({ layer, active }: { layer: HouseLayerData; active: boolean }) {
  return (
    <div className='absolute inset-0'>
      <div
        className={`absolute inset-0 motion-safe:transition-opacity ${active ? 'duration-[900ms]' : 'duration-300'}`}
        style={{ opacity: active ? HERO_CLOSING_LIGHT : 0, transitionDelay: active ? `${HERO_CLOSING_IN_MS}ms` : '0ms' }}
      >
        <LayerImage layer={layer} />
        <MovingDetails layer={layer} />
      </div>
      {HERO_FLOOR_NOTES.filter((note) => note.layer === layer.name).map((note, i) => (
        <LayerImage
          key={note.title}
          layer={layer}
          className={`motion-safe:transition-opacity ${active ? 'opacity-100 duration-700' : 'opacity-0 duration-300'}`}
          style={{
            clipPath: clipTo(layer, note.outline),
            maskImage: 'none',
            transitionDelay: active ? `${HERO_MARK_IN_MS + HERO_MARK_LIT_AFTER_MS + i * HERO_MARK_STAGGER_MS}ms` : '0ms',
          }}
        />
      ))}
    </div>
  );
}

// The box a layer's image fills, so children can be placed in % of that image.
const imageBox = (layer: HouseLayerData): CSSProperties => ({
  left: `${layer.left}%`,
  top: `${layer.top}%`,
  width: `${layer.width}%`,
  aspectRatio: `${layer.pxWidth} / ${layer.pxHeight}`,
});

const landsAt = (layer: HouseLayerData) => layer.delay + HERO_LAND_AFTER_MS;

const TOP_FLOOR_LANDS_MS = landsAt(HERO_HOUSE.layers[2]);
const ROOF_LANDS_MS = landsAt(HERO_HOUSE.layers[3]);

const SMOKE_PUFF = 'radial-gradient(closest-side, rgba(128,136,150,0.26), rgba(128,136,150,0.12) 55%, transparent)';

function Sunlight({ layer, dimmed }: { layer: HouseLayerData; dimmed: boolean }) {
  const light = HERO_SUNLIGHT.find((l) => l.layer === layer.name);
  if (!light) return null;
  const delay = `${landsAt(layer)}ms`;
  return (
    <div className={`absolute transition-opacity duration-500 [content-visibility:auto] motion-reduce:hidden ${dimmed ? 'opacity-0' : ''}`} style={imageBox(layer)} aria-hidden='true'>
      <div className='absolute inset-0 animate-sun-in overflow-hidden' style={{ '--wipe': '-100%', animationDelay: delay } as CSSProperties}>
        <div className='absolute inset-0 animate-sun-in' style={{ '--wipe': '100%', animationDelay: delay } as CSSProperties}>
          <div
            className='absolute inset-0 animate-sunbeam bg-size-[100%_100%]'
            style={{ backgroundImage: `url(/hero/sun-${layer.name}.avif)`, animationDelay: `${light.delay}s`, maskImage: layer.fade, maskComposite: layer.fade && 'intersect' }}
          />
          <Motes motes={light.motes} />
        </div>
      </div>
    </div>
  );
}

// Each string is a little out of step with the next.
const LIGHT_SETS = HERO_LIGHTS.flatMap(({ layer, bulbs }, group) =>
  ([0, 1] as const).map((half) => ({ key: `${group}-${half}`, layer, style: stringLights(bulbs, half, 'min(0.0625rem, 0.17vw)', -0.7 * group) })),
);

// Fire, string lights and chimney smoke, riding with their layer. Decorative: off for reduced motion, and content-visibility
// lets the browser stop it while it's scrolled off screen. The box starts 20% higher than the house to leave room for the smoke.
function LivingDetails({ layer }: { layer: HouseLayerData }) {
  return (
    <div
      className='absolute inset-x-0 -top-1/5 bottom-0 animate-callout-in [content-visibility:auto] motion-reduce:hidden'
      style={{ animationDelay: `${HERO_DETAILS_IN_MS}ms` }}
      aria-hidden='true'
    >
      <div className='absolute inset-x-0 top-1/6 bottom-0'>
        <div className='absolute' style={imageBox(layer)}>
          {LIGHT_SETS.filter((set) => set.layer === layer.name).map((set) => (
            <div key={set.key} className='absolute animate-twinkle' style={set.style} />
          ))}
          {layer.name === 'roof' && <RoofBirds />}
          {HERO_FIRE.layer === layer.name && <Fire />}
          {HERO_SMOKE.layer === layer.name &&
            Array.from({ length: HERO_SMOKE.puffs }, (_, i) => (
              <div
                key={i}
                className='absolute aspect-square w-[6%] -translate-1/2 animate-smoke'
                style={{
                  left: `${HERO_SMOKE.x}%`,
                  top: `${HERO_SMOKE.y}%`,
                  backgroundImage: SMOKE_PUFF,
                  animationDuration: `${HERO_SMOKE.seconds}s`,
                  animationDelay: `${HERO_DETAILS_IN_MS + (i * HERO_SMOKE.seconds * 1000) / HERO_SMOKE.puffs}ms`,
                }}
              />
            ))}
        </div>
      </div>
    </div>
  );
}

function MovingDetails({ layer }: { layer: HouseLayerData }) {
  return (
    <>
      {HERO_FRAME.layer === layer.name && (
        <div className='absolute motion-reduce:hidden' style={imageBox(layer)} aria-hidden='true'>
          <CrookedFrame startMs={ROOF_LANDS_MS} />
        </div>
      )}
      {HERO_LAMPS.layer === layer.name && (
        <div className='absolute motion-reduce:hidden' style={imageBox(layer)} aria-hidden='true'>
          <SwayingLamps startMs={TOP_FLOOR_LANDS_MS} />
        </div>
      )}
    </>
  );
}

function HouseLayer({ layer, active, dimmed }: { layer: HouseLayerData; active: boolean; dimmed: boolean }) {
  const filter = !dimmed ? HERO_DIM.rest : active && layer.name !== 'roof' ? HERO_DIM.active : HERO_DIM.others;
  const style = { ...stepVars(layer), '--floor-from': layer.from, '--floor-rebound': layer.delay ? '-0.5%' : '0%', animationDelay: `${layer.delay}ms` } as CSSProperties;

  // Bottom edge of this layer, in % of the stacked box: where its shadow falls.
  const bottom = layer.top + (layer.pxHeight / HERO_HOUSE.height) * 100;

  return (
    <div
      className={`pointer-events-none absolute inset-0 will-change-[transform,translate] motion-safe:animate-floor-in ${STEP_MOTION} ${
        active ? 'translate-x-(--step-x) translate-y-(--step-y)' : ''
      }`}
      style={style}
      data-layer={layer.name}
      data-active={active}
    >
      {/* Pre-blurred shadow under the floor; only its opacity animates (cheap), unlike an animated drop-shadow filter. */}
      <div
        className={`absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(28,26,23,0.35),transparent)] blur-lg motion-safe:transition-opacity motion-safe:duration-[1000ms] motion-safe:ease-[cubic-bezier(0.45,0,0.2,1)] ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ left: `${layer.left + 4}%`, width: `${layer.width - 8}%`, top: `${bottom - 5}%`, height: '9%' }}
        aria-hidden='true'
      />
      <div className='absolute inset-0 motion-safe:transition-[filter] motion-safe:duration-500' style={{ filter }}>
        <LayerImage layer={layer} />
        <MovingDetails layer={layer} />
      </div>
      {layer.name !== 'roof' && <LitStorage layer={layer} active={active} />}
      <Sunlight layer={layer} dimmed={dimmed} />
      <LivingDetails layer={layer} />
      <div className='hidden lg:block'>
        {HERO_CALLOUTS.map((c, i) =>
          c.layer === layer.name ? (
            <div key={c.label} className='motion-safe:animate-callout-in' style={{ animationDelay: `${HERO_CALLOUTS_IN_MS + i * HERO_CALLOUT_STAGGER_MS}ms` }}>
              <Callout label={c.label} x={c.x} y={c.y} active={active || dimmed} />
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}

// Soft white core melting into a faint cool halo, so flakes read on the cream card as well as on the house.
const FLAKE_COLORS = {
  back: ['rgba(255,255,255,0.95)', 'rgba(150,166,190,0.32)'],
  front: ['rgba(255,255,255,1)', 'rgba(150,166,190,0.22)'],
};

const snowStyle = ({ depth, tile: [w, h], drift, seconds, flakes }: SnowSheet) => {
  const [core, rim] = FLAKE_COLORS[depth];
  return {
    backgroundImage: flakes
      .map(([x, y, r]) => `radial-gradient(circle at ${x}px ${y}px, ${core} ${(r * 0.3).toFixed(2)}px, ${rim} ${(r * 0.66).toFixed(2)}px, transparent ${r}px)`)
      .join(', '),
    backgroundSize: `${w}px ${h}px`,
    // One spare tile above (and beside, when drifting) covers the space the sheet moves out of.
    top: -h,
    right: drift < 0 ? drift * w : 0,
    left: drift > 0 ? -drift * w : 0,
    '--snow-x': `${drift * w}px`,
    '--snow-y': `${h}px`,
    animationDuration: `${seconds}s`,
  } as CSSProperties;
};

// Endless light snowfall, one sheet of flakes per depth. Decorative: ignores the pointer, off for reduced motion, and
// content-visibility lets the browser stop it while it's scrolled off screen.
function HouseSnow({ depth }: { depth: SnowSheet['depth'] }) {
  return (
    <div
      data-snow={depth}
      className='pointer-events-none absolute inset-x-0 -top-[14%] bottom-0 overflow-hidden [content-visibility:auto] mask-[linear-gradient(to_bottom,transparent,black_14%,black_55%,transparent)] animate-callout-in motion-reduce:hidden'
      style={{ animationDelay: `${HERO_SNOW_IN_MS}ms` }}
      aria-hidden='true'
    >
      {HERO_SNOW_SHEETS.filter((s) => s.depth === depth).map((s) => (
        <div key={s.tile.join()} className={`absolute bottom-0 animate-snow-fall ${s.desktopOnly ? 'hidden lg:block' : ''}`} style={snowStyle(s)} />
      ))}
    </div>
  );
}

// Santa flies past behind the house every so often. Decorative: ignores the pointer, off for reduced motion, and
// content-visibility lets the browser stop it while it's scrolled off screen. The box reaches above the house, into the sky.
function SantaFlight() {
  const delay = { animationDelay: `${HERO_SLEIGH_IN_MS}ms` };
  return (
    <div className='pointer-events-none absolute inset-x-0 -top-1/5 bottom-0 [content-visibility:auto] motion-reduce:hidden' aria-hidden='true'>
      <div className='absolute top-[25%] left-0 w-[18%] animate-sleigh-across' style={delay}>
        <div className='animate-sleigh-climb' style={delay}>
          <SantaSleigh className='block h-auto w-full' />
        </div>
      </div>
    </div>
  );
}

const dustPuff = (core: string, speck: string, haze: string) =>
  [
    ...['14% 38%', '27% 74%', '44% 20%', '63% 80%', '74% 28%', '88% 60%'].map((at) => `radial-gradient(circle at ${at}, rgb(${core}) 1px, rgba(${speck},0.35) 1.6px, transparent 2.4px)`),
    `radial-gradient(28% 40% at 34% 56%, rgba(${core},0.85), transparent)`,
    `radial-gradient(32% 44% at 62% 48%, rgba(${core},0.8), transparent)`,
    `radial-gradient(closest-side, rgba(${core},0.6), rgba(${haze},0.3) 55%, transparent)`,
  ].join(', ');

const DUST_PUFF = HERO_SNOW_ENABLED ? dustPuff('255,255,255', '150,166,190', '172,186,207') : dustPuff('255,236,200', '160,116,60', '201,160,102');

function LandingDust({ layer }: { layer: HouseLayerData }) {
  const start = landsAt(layer);
  const leaves = HERO_SNOW_ENABLED || layer.name === 'roof' ? [] : HERO_LEAVES;
  return (
    <div className='pointer-events-none absolute motion-reduce:hidden' style={imageBox(layer)} aria-hidden='true'>
      {HERO_DUST.map(({ x, y, roofY, size, dx, dy }) => (
        <div
          key={x}
          className='absolute aspect-[1.7] -translate-1/2 animate-dust opacity-0'
          style={
            {
              left: `${x}%`,
              top: `${layer.name === 'roof' ? roofY : y}%`,
              width: `${size}%`,
              backgroundImage: DUST_PUFF,
              '--dust-x': `${dx}%`,
              '--dust-y': `${dy}%`,
              animationDelay: `${start}ms`,
            } as CSSProperties
          }
        />
      ))}
      {leaves.map(({ x, y, size, dx, dy, turn, color, delay, desktopOnly }) => (
        <div
          key={x}
          className={`absolute aspect-square animate-leaf-fall rounded-[0_100%] opacity-0 ${desktopOnly ? 'hidden lg:block' : ''}`}
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: `max(${size}%, 6px)`,
              backgroundColor: color,
              '--leaf-x': `${dx}%`,
              '--leaf-y': `${dy}%`,
              '--leaf-turn': `${turn}deg`,
              animationDelay: `${start + delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function TourCaption({ toured }: { toured: HouseLayerData['name'] | null }) {
  return (
    <div className='relative mt-6 grid px-3 text-center lg:hidden'>
      {[{ layer: null, ...HERO_SCOPE_MOBILE }, ...HERO_TOUR].map(({ layer, title, text }) => (
        <div
          key={title}
          data-caption={layer ?? 'all'}
          className={`col-start-1 row-start-1 transition-opacity duration-500 ${layer === toured ? 'delay-150' : 'opacity-0'}`}
          aria-hidden={layer !== null}
        >
          <p className='font-serif text-[30px] leading-none tracking-[-0.01em] text-[#1C1A17]'>{title}</p>
          <p className='mx-auto mt-2.5 max-w-xs text-[15px] leading-snug text-balance text-[#4A463F]'>{text}</p>
        </div>
      ))}
    </div>
  );
}

// Starts with the floors held apart, then each drops into place and knocks up a puff of dust. Hovering a floor slides just that floor out toward the viewer.
function HeroHouse() {
  const [hovered, setHovered] = useState<HouseLayerData['name'] | null>(null);
  const [toured, setToured] = useState<HouseLayerData['name'] | null>(null);
  const [seen, setSeen] = useState(() => !('IntersectionObserver' in window));
  const house = useRef<HTMLDivElement>(null);
  const active = hovered ?? toured;
  const isMobile = useIsMobile();
  const dimmed = HERO_FLOOR_NOTES.some((note) => note.layer === active);

  useEffect(() => {
    if (seen || !house.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: HERO_IN_VIEW });
    observer.observe(house.current);
    return () => observer.disconnect();
  }, [seen]);

  useEffect(() => {
    if (!seen || !window.matchMedia(HERO_TOUR_MEDIA).matches) return;
    const stops = [...HERO_TOUR.map(({ layer }) => layer), null];
    const timers = stops.map((stop, i) => setTimeout(() => setToured(stop), HERO_TOUR_IN_MS + i * HERO_TOUR_STEP_MS));
    return () => timers.forEach(clearTimeout);
  }, [seen]);

  return (
    <>
      <div
        ref={house}
        role='img'
        aria-label={HERO_HOUSE.alt}
        data-waiting={!seen}
        className='relative'
        style={{ aspectRatio: `${HERO_HOUSE.width} / ${HERO_HOUSE.height}` }}
        onPointerLeave={() => setHovered(null)}
      >
        {/* Soft ground shadow under the plinth (the render is cut out on transparent). */}
        <div
          className='absolute inset-x-[2%] bottom-[-5%] h-[13%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(28,26,23,0.2),transparent)] blur-lg motion-safe:animate-ground-in'
          aria-hidden='true'
        />
        {HERO_SNOW_ENABLED && <SantaFlight />}
        {HERO_SNOW_ENABLED && <HouseSnow depth='back' />}
        <StartledBirds startMs={ROOF_LANDS_MS} />
        {HERO_HOUSE.layers.map((layer) => (
          // The roof lifts with the top floor too, so that floor has room to slide out from under it.
          <HouseLayer key={layer.name} layer={layer} active={active === layer.name || (layer.name === 'roof' && active === 'floor-3')} dimmed={dimmed} />
        ))}
        {/* The ground floor is already standing, so only what lands on it raises dust. */}
        {HERO_HOUSE.layers.slice(1).map((layer) => (
          <LandingDust key={layer.name} layer={layer} />
        ))}
        {HERO_SNOW_ENABLED && <HouseSnow depth='front' />}
        {/* Hover zones: one fixed band per floor, on top of the images (which overlap as full-size boxes). */}
        {HERO_HOUSE.layers.map(({ name, hit: [top, bottom] }) => (
          <div
            key={name}
            data-hit={name}
            className='absolute inset-x-0 z-20 hidden lg:block'
            style={{ top: `${top}%`, height: `${bottom - top}%` }}
            onPointerEnter={() => setHovered(name)}
            aria-hidden='true'
          />
        ))}
        {HERO_HOUSE.layers.slice(0, 3).map((layer) => (
          <div
            key={layer.name}
            data-note={layer.name}
            data-active={active === layer.name}
            className={`pointer-events-none absolute inset-0 z-30 ${STEP_MOTION} ${active === layer.name ? 'translate-x-(--step-x) translate-y-(--step-y)' : ''}`}
            style={stepVars(layer)}
            aria-hidden='true'
          >
            <FloorMarks layer={layer} active={active === layer.name} isMobile={isMobile} />
          </div>
        ))}
      </div>
      <TourCaption toured={toured} />
    </>
  );
}


export const LandingHero = () => {
  return (
    <section className='px-4 pt-4'>
      <div className='mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#F1ECE3]'>
        <div className='grid items-center gap-6 px-6 pt-12 lg:grid-cols-12 lg:gap-4 lg:px-12 lg:pt-16'>
          {/* Copy */}
          <div className='relative z-10 flex flex-col lg:col-span-5'>
            <h1
              className='text-[56px] leading-[0.92] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[80px] lg:text-[104px] motion-safe:animate-item-in'
              style={enter(0)}
            >
              <span className='mb-5 block text-[13px] leading-normal font-semibold tracking-[0.12em] text-[#5E6E4F] uppercase'>{HERO_EYEBROW}</span>{' '}
              Make room
              <br />
              for living.
            </h1>

            <p className='mt-8 max-w-md text-[15px] leading-normal text-[#4A463F] motion-safe:animate-item-in' style={enter(1)}>
              {HERO_SUBTEXT.lead}{' '}
              <span className='mt-1.5 block text-[22px] leading-snug font-medium tracking-[-0.02em] text-balance text-[#1C1A17] lg:text-[24px]'>{HERO_SUBTEXT.places}</span>
            </p>

            <a
              href='#services'
              className='group mt-6 inline-flex w-fit items-center gap-2 border-b border-[#1C1A17] pb-0.5 text-[15px] text-[#1C1A17] motion-safe:animate-item-in'
              style={enter(2)}
            >
              Explore our services
              <span className='transition-transform duration-300 group-hover:translate-x-1' aria-hidden='true'>→</span>
            </a>

            <ul aria-label={HERO_PERKS_LABEL} className='mt-10 max-w-md border-t border-[#1C1A17]/15 motion-safe:animate-item-in' style={enter(3)}>
              {HERO_PERKS.map(({ title, text }) => (
                <li key={title} className='grid gap-x-5 gap-y-1 border-b border-[#1C1A17]/15 py-3 text-[15px] leading-snug sm:grid-cols-[8.5rem_1fr]'>
                  <span className='font-medium text-[#1C1A17]'>{title}</span>{' '}
                  <span className='text-[#4A463F]'>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* House */}
          <div className='relative -mx-3 py-6 lg:col-span-7 lg:mx-0 lg:-mr-8 lg:py-10'>
            <div className='pointer-events-none absolute -inset-6' style={GRID_STYLE} aria-hidden='true' />
            <div className='mx-auto max-w-[52rem]'>
              <HeroHouse />
            </div>
            <p className='relative mx-auto mt-10 hidden max-w-lg text-center text-balance text-[15px] text-[#4A463F] lg:block'>{HERO_SCOPE}</p>
          </div>
        </div>

        {/* Tagline strip: serif line with a sage accent, like the section headings, and the site's pill CTA */}
        <div className='mt-6 flex flex-wrap items-center justify-between gap-4 bg-[#1C1A17] px-6 py-5 lg:px-12'>
          <p className="font-serif text-[28px] leading-none tracking-[-0.01em] text-[#FBFAF7] lg:text-[36px]">
            {HERO_TAGLINE.title} <em className='text-[#C9D3BC]'>{HERO_TAGLINE.accent}</em>
          </p>
          <ArrowPillLink to={HERO_CTA.to} tone='light'>
            {HERO_CTA.label}
          </ArrowPillLink>
        </div>
      </div>
    </section>
  );
};
