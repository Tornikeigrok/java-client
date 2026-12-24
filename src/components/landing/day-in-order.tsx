import { useEffect, useRef, useState } from 'react';
import { m, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import { CLOUD_PUFFS, CLOUD_SPOTS, DAY_HEADING, DAY_MOMENTS, DAY_ROOMS, DAY_SKIES, LIGHTS_OUT_MS, type Sky } from './constants/landing-day-constants';
import { HERO_CTA, HERO_HOUSE, type HouseLayer } from './constants/landing-hero-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';

type Scenes = typeof import('./utils/day-scenes');

const LAST = DAY_MOMENTS.length - 1;
const SKIES = Object.entries(DAY_SKIES) as [Sky, string][];

// Scroll to time of day: the clock runs between moments and rests for a stretch on each one.
const REST = 0.3;
const SCROLL_STOPS = DAY_MOMENTS.flatMap((_, i) => [i === 0 ? 0 : (i + REST) / (LAST + 1), i === LAST ? 1 : (i + 1 - REST) / (LAST + 1)]);
const TIME_STOPS = DAY_MOMENTS.flatMap(({ minutes }) => [minutes, minutes]);

const clock = (value: number) => {
  const minutes = Math.round(value);
  const h = Math.floor(minutes / 60);
  return { time: `${((h + 11) % 12) + 1}:${String(minutes % 60).padStart(2, '0')}`, half: h < 12 ? 'am' : 'pm' };
};
const label = (minutes: number) => `${clock(minutes).time} ${clock(minutes).half}`;

const SLOW = 'duration-[1400ms] ease-[cubic-bezier(0.45,0,0.2,1)]';

// The hero's house rendered at twice the size, with everyday things around the rooms. Same crops as the hero's files, so
// its layer geometry applies as is. The widths follow from it: full size, and 60% for phones and standard screens.
const FULL = 2;
const widths = (layer: HouseLayer) => [Math.round(layer.pxWidth * FULL * 0.6), layer.pxWidth * FULL];
const srcSet = (layer: HouseLayer, ext: 'avif' | 'webp') => widths(layer).map((w) => `/day-house/${layer.name}-${w}.${ext} ${w}w`).join(', ');

// Sun or moon on an oval path (--rx, --ry) around the house: 24 hours a lap, the sun on top at noon and the moon opposite.
function Orb({ minutes, moon = false, className }: { minutes: MotionValue<number>; moon?: boolean; className: string }) {
  const transform = useTransform(minutes, (v) => {
    const angle = (v / 1440) * 2 * Math.PI + (moon ? 0 : Math.PI);
    return `translate(calc(${Math.sin(angle).toFixed(4)} * var(--rx) - 50%), calc(${(-Math.cos(angle)).toFixed(4)} * var(--ry) - 50%))`;
  });
  return <m.span data-moon={moon || undefined} className={`absolute top-[80%] left-1/2 rounded-full lg:top-[78%] lg:left-[71%] ${className}`} style={{ transform }} />;
}

// A few small, faint clouds near the moon. Soft gradients rather than blur filters, so they cost next to nothing to paint.
function Clouds({ night }: { night: boolean }) {
  return (
    <div data-clouds className={`absolute inset-0 text-[#C9D3D6] transition-opacity ${SLOW} ${night ? '' : 'opacity-0'}`}>
      <svg className='absolute size-0'>
        <radialGradient id='cloud-puff'>
          <stop stopColor='currentColor' stopOpacity='0.5' />
          <stop offset='0.5' stopColor='currentColor' stopOpacity='0.2' />
          <stop offset='1' stopColor='currentColor' stopOpacity='0' />
        </radialGradient>
        <symbol id='cloud' viewBox='0 0 400 120'>
          {CLOUD_PUFFS.map(([cx, cy, rx, ry]) => (
            <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill='url(#cloud-puff)' />
          ))}
        </symbol>
      </svg>
      {CLOUD_SPOTS.map((spot) => (
        <svg key={spot} viewBox='0 0 400 120' className={`absolute ${spot}`}>
          <use href='#cloud' />
        </svg>
      ))}
    </div>
  );
}

function Floor({ layer }: { layer: HouseLayer }) {
  const sizes = `(min-width: 1024px) ${(1.04 * layer.width).toFixed(0)}vw, ${(1.65 * layer.width).toFixed(0)}vw`;
  return (
    <picture>
      <source type='image/avif' srcSet={srcSet(layer, 'avif')} sizes={sizes} />
      <source type='image/webp' srcSet={srcSet(layer, 'webp')} sizes={sizes} />
      <img
        src={`/day-house/${layer.name}-${widths(layer)[0]}.webp`}
        alt=''
        width={layer.pxWidth}
        height={layer.pxHeight}
        loading='lazy'
        decoding='async'
        draggable={false}
        className='absolute h-auto select-none'
        style={{ left: `${layer.left}%`, top: `${layer.top}%`, width: `${layer.width}%` }}
      />
    </picture>
  );
}

// The house by day, a night copy faded over it, then each floor's rooms lit on top. Only opacity and transform change.
// It is laid out at its closest size and scaled down from there, so it stays sharp wherever the camera is.
function House({ index, scenes }: { index: number; scenes: Scenes | null }) {
  const { dark, lit, camera, sky } = DAY_MOMENTS[index];
  const night = sky === 'night';
  // Phones: the house plays in its own window under the copy, so a close-up never runs over the text.
  return (
    <div className='absolute inset-x-0 top-[max(45%,23rem)] bottom-0 overflow-hidden mask-[linear-gradient(transparent,black_14%)] lg:top-0 lg:left-[37%] lg:mask-[linear-gradient(to_right,transparent,black_16%)]' aria-hidden='true'>
      <div
        data-camera
        className={`absolute top-1/2 left-1/2 w-[165vw] origin-top-left will-change-transform motion-safe:transition-transform lg:top-[54%] lg:w-[min(104vw,165svh)] ${SLOW}`}
        style={{ aspectRatio: `${HERO_HOUSE.width} / ${HERO_HOUSE.height}`, transform: `scale(${camera.scale}) translate(${-camera.x}%, ${-camera.y}%)` }}
      >
        {scenes && <scenes.DawnBirds active={index === 0} />}
        <div className='absolute inset-x-[6%] bottom-[-3%] h-[8%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,18,15,0.4),transparent)]' />
        {HERO_HOUSE.layers.map((layer) => (
          <Floor key={layer.name} layer={layer} />
        ))}
        <div data-night-copy className={`absolute inset-0 brightness-[0.26] saturate-[0.6] transition-opacity ${SLOW}`} style={{ opacity: dark }}>
          {HERO_HOUSE.layers.map((layer) => (
            <Floor key={layer.name} layer={layer} />
          ))}
        </div>
        {DAY_ROOMS.map((room) => (
          <div
            key={room.layer}
            data-room={room.layer}
            className={`absolute inset-0 transition-opacity ${SLOW}`}
            // At night the rooms downstairs switch off one after another, quicker than the usual fade.
            style={{ clipPath: room.clip, opacity: lit.includes(room.layer) ? 1 : 0, ...(night && room.layer in LIGHTS_OUT_MS && { transitionDelay: `${LIGHTS_OUT_MS[room.layer]}ms`, transitionDuration: '500ms' }) }}
          >
            <Floor layer={HERO_HOUSE.layers.find((l) => l.name === room.layer)!} />
          </div>
        ))}
        {scenes && (
          <>
            <scenes.DawnRoom active={index === 0} />
            <scenes.EveningDetails active={sky === 'dusk'} night={night} />
            <scenes.NightLights active={night} />
          </>
        )}
      </div>
    </div>
  );
}

export function DayInOrder() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  // Re-renders only when the day reaches a new moment; the clock and the sun follow the scroll without React.
  useMotionValueEvent(scrollYProgress, 'change', (p) => setIndex(Math.min(LAST, Math.floor(p * (LAST + 1)))));
  const minutes = useTransform(scrollYProgress, SCROLL_STOPS, TIME_STOPS);
  const time = useTransform(minutes, (v) => clock(v).time);
  const half = useTransform(minutes, (v) => clock(v).half);

  // The animated details are far below the fold, so their code is fetched only once the section is a screen away.
  const near = useInView(trackRef, { once: true, margin: '100% 0px' });
  const [scenes, setScenes] = useState<Scenes | null>(null);
  useEffect(() => {
    if (!near) return;
    // Decoration only: if it can't be fetched, the day plays without it.
    import('./utils/day-scenes').then(setScenes, () => {});
  }, [near]);

  const { sky } = DAY_MOMENTS[index];
  const night = sky === 'night';

  return (
    <section id='ordinary-day' aria-labelledby='ordinary-day-title' className='pt-28 pb-28 lg:pt-36 lg:pb-36'>
      <m.div {...IN_VIEW} variants={STAGGER} className='mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6 lg:px-10'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {DAY_HEADING.eyebrow}
          </m.p>
          <m.h2 id='ordinary-day-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {DAY_HEADING.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{DAY_HEADING.accent}</em>
          </m.h2>
        </div>
        <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {DAY_HEADING.aside}
        </m.p>
      </m.div>

      {/* The tall track is the day; the panel stays pinned while it plays. Each moment gets one full screen of scrolling. */}
      <div ref={trackRef} className='relative mt-12 px-4 lg:mt-16' style={{ height: `${(LAST + 2) * 100}svh` }}>
        {/* Where a flick comes to rest: the middle of each moment, never skipping one (snapping is switched on in index.css). */}
        {DAY_MOMENTS.map((moment, i) => (
          <div key={moment.minutes} data-stop className='pointer-events-none absolute left-0 h-px w-px snap-start snap-always' style={{ top: `${i * 100 + 50}svh` }} aria-hidden='true' />
        ))}
        <div className={`sticky top-4 h-[calc(100svh-2rem)] overflow-hidden rounded-[28px] transition-colors ${SLOW} ${night ? 'text-[#FBFAF7]' : 'text-[#1C1A17]'}`}>
          <div className='absolute inset-0' aria-hidden='true'>
            {SKIES.map(([name, background]) => (
              <div key={name} data-sky={name} className={`absolute inset-0 transition-opacity ${SLOW}`} style={{ background, opacity: name === sky ? 1 : 0 }} />
            ))}
            <Orb
              minutes={minutes}
              className='size-16 bg-[#FFF6DF] shadow-[0_0_90px_40px_rgba(255,232,186,0.75)] [--rx:20svh] [--ry:33svh] lg:size-28 lg:[--rx:44svh] lg:[--ry:64svh]'
            />
            <Orb
              minutes={minutes}
              moon
              className={`size-10 bg-[#EEF0E8] shadow-[0_0_70px_18px_rgba(226,232,224,0.28)] transition-opacity [--rx:20svh] [--ry:33svh] lg:size-[72px] lg:[--rx:62svh] lg:[--ry:62svh] ${SLOW} ${night ? '' : 'opacity-0'}`}
            />
            {/* Phones: only the sky under the copy, so no star lands on the text. */}
            <div className='absolute inset-x-0 top-[44%] bottom-0 lg:top-0'>
              {scenes && <scenes.NightSky active={night} />}
            </div>
            <Clouds night={night} />
          </div>

          <House index={index} scenes={scenes} />

          <div className='relative flex h-full flex-col px-6 pt-24 pb-7 lg:w-[43%] lg:justify-center lg:px-12 lg:pt-20 lg:pb-24'>
            <p data-clock className='flex items-baseline gap-2 font-medium tracking-[-0.055em] tabular-nums' aria-hidden='true'>
              <m.span className='text-[76px] leading-none lg:text-[clamp(96px,10vw,152px)]'>{time}</m.span>
              <m.span className='text-[24px] tracking-[-0.03em] lg:text-[34px]'>{half}</m.span>
            </p>

            {/* Every moment shares one grid cell: all the copy stays in the page and nothing changes height. */}
            <ol className='mt-4 grid lg:mt-8 [&>*]:col-start-1 [&>*]:row-start-1'>
              {DAY_MOMENTS.map((moment, i) => (
                <li
                  key={moment.minutes}
                  data-active={i === index}
                  className={`motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    i === index ? 'motion-safe:delay-200' : `opacity-0 ${i < index ? '-translate-y-4' : 'translate-y-4'}`
                  }`}
                >
                  <time className='sr-only'>{label(moment.minutes)}</time>
                  <h3 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-balance lg:text-[clamp(40px,3.9vw,58px)]'>{moment.title}</h3>
                  <p className='mt-3 max-w-sm text-[16px] leading-relaxed opacity-80 lg:mt-5 lg:text-[17px]'>{moment.body}</p>
                  {i === LAST && (
                    <div className='mt-5 lg:mt-8' inert={i !== index}>
                      <ArrowPillLink to={HERO_CTA.to} tone='light'>
                        {HERO_CTA.label}
                      </ArrowPillLink>
                    </div>
                  )}
                </li>
              ))}
            </ol>

            <div className='absolute bottom-10 left-12 hidden w-72 lg:block' aria-hidden='true'>
              <div className='relative h-px bg-current/25'>
                <m.div className='absolute inset-0 origin-left bg-current' style={{ scaleX: scrollYProgress }} />
              </div>
              <p className='mt-3 flex justify-between text-[12px] tabular-nums opacity-70'>
                <span>{label(DAY_MOMENTS[0].minutes)}</span>
                <span>{label(DAY_MOMENTS[LAST].minutes)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
