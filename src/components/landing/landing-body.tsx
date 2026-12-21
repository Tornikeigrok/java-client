import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'motion/react';
import { Link } from 'react-router';
import {
  BEFORE_AFTER,
  BEFORE_AFTER_HINT,
  BEFORE_AFTER_PINS,
  BEFORE_AFTER_START,
  BEFORE_AFTER_STATS,
  BEFORE_AFTER_VISIT,
  FAQS,
  FAQ_HEADING,
  FAQ_PROMISES,
  FADE_IN,
  FADE_UP,
  IN_VIEW,
  LINE_DRAW,
  PRICE_SWAP,
  PRICING_HEADING,
  PRICING_NOTE,
  PRICING_PLANS,
  RECURRING_DISCOUNT_LABEL,
  REVIEWS,
  REVIEWS_HEADING,
  REVIEW_AUTOPLAY_MS,
  ROOMS,
  ROOMS_HEADING,
  ROOMS_START,
  ROOM_PHASES,
  SCOPE_PLAN_CELLS,
  SERVICES,
  STAGGER,
  SERVICES_HEADING,
  type Photo,
} from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { HowItWorks } from './how-it-works';
import { ArrowPillLink } from './utils/arrow-pill-link';

const loadMotionFeatures = () => import('./utils/motion-features').then((mod) => mod.default);

const SERIF = "font-['Instrument_Serif']";
const SECTION = 'mx-auto max-w-7xl scroll-mt-28 px-6 lg:px-10';

function CheckIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' className={className} fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      <path d='M20 6 9 17l-5-5' />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      <path d='M5 12h14M13 6l6 6-6 6' />
    </svg>
  );
}

// Renders the photo, or a labelled placeholder while src is null.
function PhotoImg({ photo, className }: { photo: Photo; className: string }) {
  if (!photo.src) {
    return (
      <div role='img' aria-label={photo.alt} className={`grid place-items-center bg-[#E4DFD4] p-6 text-center text-[13px] text-[#7A7368] ${className}`}>
        [Photo: {photo.alt}]
      </div>
    );
  }
  return (
    <img
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading='lazy'
      decoding='async'
      style={{ objectPosition: photo.objectPosition }}
      className={`object-cover ${className}`}
    />
  );
}

// Tiny floor plan: the rooms a service covers light up one after another when its column is active.
function ScopePlan({ cells, active, dark = false }: { cells: number[]; active: boolean; dark?: boolean }) {
  return (
    <div className='grid grid-cols-4 gap-[3px]' aria-hidden='true'>
      {Array.from({ length: SCOPE_PLAN_CELLS }, (_, c) => {
        const order = cells.indexOf(c);
        const filled = order !== -1;
        return (
          <span
            key={c}
            className={`h-3.5 w-5 rounded-[3px] transition-colors duration-500 ${
              !filled
                ? dark
                  ? 'border border-[#FBFAF7]/20'
                  : 'border border-[#1C1A17]/15'
                : active
                  ? dark
                    ? 'bg-[#C9D3BC]'
                    : 'bg-[#5E6E4F]'
                  : 'bg-[#1C1A17]/20 max-lg:bg-[#5E6E4F]'
            }`}
            style={{ transitionDelay: active && filled ? `${order * 60}ms` : '0ms' }}
          />
        );
      })}
    </div>
  );
}

// Three columns as one spec sheet. On desktop a sage panel rests on the featured service and glides to whichever
// column is hovered or focused; it moves by `translate` (compositor-only), so nothing reflows.
function Services() {
  const featured = SERVICES.findIndex((s) => s.featured);
  const [active, setActive] = useState(featured);

  return (
    <section id='services' className={`${SECTION} pb-28 lg:pb-36`}>
      <m.div {...IN_VIEW} variants={STAGGER}>
        <div className='flex flex-wrap mt-32 items-start justify-between gap-6'>
          <m.h2 variants={FADE_UP} className='text-[48px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[64px] lg:text-[70px]'>
            {SERVICES_HEADING.title}
            <br />
            {SERVICES_HEADING.accent}
          </m.h2>
          <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#2E2B26] lg:pt-4'>
            {SERVICES_HEADING.aside}
          </m.p>
        </div>
        <m.div variants={LINE_DRAW} className='mt-12 h-px origin-left bg-[#1C1A17]/15' aria-hidden='true' />
      </m.div>

      <m.div {...IN_VIEW} variants={STAGGER} className='relative mt-6' onPointerLeave={() => setActive(featured)}>
        <m.div
          variants={FADE_IN}
          className='pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 rounded-[24px] bg-[#E6E7D7] motion-safe:transition-[translate] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] lg:block'
          style={{ translate: `${active * 100}% 0` }}
          aria-hidden='true'
        />

        <ul className='relative grid divide-y divide-[#1C1A17]/12 lg:grid-cols-3 lg:divide-x lg:divide-y-0'>
          {SERVICES.map((service, i) => {
            const isActive = i === active;
            return (
              <m.li
                key={service.name}
                variants={FADE_UP}
                data-active={isActive}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`flex flex-col py-10 lg:px-8 ${service.featured ? 'max-lg:-mx-6 max-lg:rounded-[24px] max-lg:bg-[#E6E7D7] max-lg:px-6' : ''}`}
              >
                <div className='flex items-start justify-between gap-4'>
                  <span className='text-[13px] font-medium text-[#7A7368] tabular-nums'>{String(i + 1).padStart(2, '0')}</span>
                  <div className='flex flex-col items-end gap-2'>
                    <ScopePlan cells={service.scope.cells} active={isActive} />
                    <span className='text-[12px] text-[#7A7368]'>{service.scope.label}</span>
                  </div>
                </div>

                <h3 className='mt-8 text-[32px] leading-none font-medium tracking-[-0.035em] text-[#1C1A17] lg:text-[36px]'>{service.name}</h3>
                <p className='mt-4 max-w-xs text-[16px] leading-relaxed text-[#4A463F]'>{service.pitch}</p>

                <ul className='mt-8 flex flex-col gap-3 pb-10'>
                  {service.includes.map((item) => (
                    <li key={item} className='flex items-center gap-3 text-[15px] text-[#2E2B26]'>
                      <CheckIcon className='size-4 shrink-0 text-[#5E6E4F]' />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className='mt-auto flex items-center gap-4 border-t border-[#1C1A17]/12 pt-5 text-[15px]'>
                  <span className='text-[22px] font-medium tracking-[-0.02em] text-[#1C1A17]'>{service.price}</span>
                  <span className='h-5 w-px bg-[#1C1A17]/15' aria-hidden='true' />
                  <span className='text-[#5E6E4F]'>{service.duration}</span>
                  <Link to='/book' aria-label={`Book a visit for ${service.name}`} className='group ml-auto inline-flex items-center gap-1.5 text-[#1C1A17]'>
                    Book a visit
                    <ArrowIcon />
                  </Link>
                </div>
              </m.li>
            );
          })}
        </ul>
      </m.div>
    </section>
  );
}

// Visit clock for a slider position, snapped to the step: 0% = arrival, 100% = done.
function visitTime(p: number) {
  const { startMinutes, durationMinutes, stepMinutes } = BEFORE_AFTER_VISIT;
  const minutes = startMinutes + Math.round((p / 100) * (durationMinutes / stepMinutes)) * stepMinutes;
  const h = Math.floor(minutes / 60);
  return `${((h + 11) % 12) + 1}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

// Ruler labels every half hour, at their % position; only the two ends carry am/pm.
const RULER_STEPS = BEFORE_AFTER_VISIT.durationMinutes / 30;
const RULER_LABELS = Array.from({ length: RULER_STEPS + 1 }, (_, i) => {
  const at = (i * 100) / RULER_STEPS;
  const end = i === 0 || i === RULER_STEPS;
  return { at, label: end ? visitTime(at) : visitTime(at).replace(/ [ap]m$/, '') };
});

// Drafting ruler: a tick every 15 minutes, a taller one every hour.
const RULER_TICKS = {
  backgroundImage: [
    `repeating-linear-gradient(90deg, rgba(251,250,247,0.45) 0 1px, transparent 1px ${(6000 / BEFORE_AFTER_VISIT.durationMinutes).toFixed(4)}%)`,
    `repeating-linear-gradient(90deg, rgba(251,250,247,0.2) 0 1px, transparent 1px ${(1500 / BEFORE_AFTER_VISIT.durationMinutes).toFixed(4)}%)`,
  ].join(', '),
  backgroundSize: '100% 100%, 100% 55%',
  backgroundRepeat: 'no-repeat',
};

// A number that counts from `before` to `after` as the slider moves. Rendered from a motion value: no re-renders.
function LiveStat({ position, label, before, after }: { position: MotionValue<number>; label: string; before: number; after: number }) {
  const value = useTransform(position, (p) => String(Math.round(before + ((after - before) * p) / 100)));
  return (
    <m.div variants={FADE_UP} className='flex flex-col gap-2'>
      <dt className='text-[13px] text-[#FBFAF7]/55'>{label}</dt>
      <m.dd className='order-first text-[40px] leading-none font-medium tracking-[-0.03em] text-[#FBFAF7] tabular-nums lg:text-[48px]'>{value}</m.dd>
    </m.div>
  );
}

// Pin on a shelf: the problem while the clutter still covers it, the fix once the handle has wiped past.
function ShelfPin({ position, x, y, before, after }: { position: MotionValue<number> } & (typeof BEFORE_AFTER_PINS)[number]) {
  // Stepped, not interpolated: the label flips the moment the handle crosses the pin, and the CSS transition
  // makes that flip a quick fade. A scrubbed crossfade would leave both pills half-visible if you stop on a pin.
  const fixed = useTransform(position, (p) => (p >= x ? 1 : 0));
  const problem = useTransform(fixed, (v) => 1 - v);
  return (
    <div className='pointer-events-none absolute flex -translate-x-1/2 -translate-y-full flex-col items-center' style={{ left: `${x}%`, top: `${y}%` }}>
      <span className='grid text-[13px] leading-none font-medium whitespace-nowrap [&>*]:col-start-1 [&>*]:row-start-1'>
        <m.span style={{ opacity: problem }} className='justify-self-center transition-opacity duration-[250ms] rounded-full bg-[#1C1A17]/80 px-3 py-1.5 text-[#FBFAF7] backdrop-blur'>
          {before}
        </m.span>
        <m.span style={{ opacity: fixed }} className='justify-self-center transition-opacity duration-[250ms] rounded-full bg-[#FBFAF7] px-3 py-1.5 text-[#1C1A17] shadow-[0_2px_10px_rgba(28,26,23,0.18)]'>
          {after}
        </m.span>
      </span>
      <span className='h-6 w-px bg-[#FBFAF7]/90' />
      <span className='size-2 rounded-full bg-[#FBFAF7] ring-[3px] ring-[#1C1A17]/40' />
    </div>
  );
}

// Dark card that plays back one real visit: drag the handle left to right to wipe the clutter away. The ruler
// under the photo is the visit's afternoon, and the readouts count down the mess and up the system as you go.
function BeforeAfter() {
  // Motion value, not state: dragging updates the DOM directly without re-rendering React.
  const position = useMotionValue(BEFORE_AFTER_START);
  const clipPath = useTransform(position, (p) => `inset(0 ${100 - p}% 0 0)`);
  const handleLeft = useTransform(position, (p) => `${p}%`);
  const clock = useTransform(position, visitTime);

  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const hint = useRef<AnimationPlaybackControls | null>(null);
  const touched = useRef(false);

  const stopHint = () => {
    touched.current = true;
    hint.current?.stop();
  };

  // animate() is ~23kb gzip, so it's fetched only once the slider is on screen.
  useEffect(() => {
    if (!inView || reduceMotion) return;
    let cancelled = false;
    import('motion').then(({ animate }) => {
      if (cancelled || touched.current) return;
      const { keyframes, duration, delay } = BEFORE_AFTER_HINT;
      hint.current = animate(position, keyframes, { duration, delay, ease: 'easeInOut' });
    });
    return () => {
      cancelled = true;
      hint.current?.stop();
    };
  }, [inView, reduceMotion, position]);

  return (
    <section aria-labelledby='before-after-title' className='px-4'>
      <div className='relative isolate mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#1C1A17] px-6 py-12 text-[#FBFAF7] lg:px-12 lg:py-14'>
        {/* Same drafting grid as the hero, inverted for the dark card. */}
        <div
          className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60%] bg-[size:56px_56px] [background-image:linear-gradient(to_right,rgba(251,250,247,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(251,250,247,0.05)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent)]'
          aria-hidden='true'
        />

        <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-8'>
          <div>
            <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#C9D3BC] uppercase'>
              {BEFORE_AFTER.eyebrow}
            </m.p>
            <m.h2 id='before-after-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[52px] lg:text-[56px]'>
              {BEFORE_AFTER.title}
              <br />
              <em className={`${SERIF} font-normal tracking-[-0.01em] text-[#C9D3BC]`}>{BEFORE_AFTER.accent}</em>
            </m.h2>
          </div>
          <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#FBFAF7]/70'>
            {BEFORE_AFTER.body}
          </m.p>
        </m.div>

        <div className='mt-10 grid gap-10 lg:grid-cols-12'>
        {/* Photo + ruler share one invisible range input, so either can be dragged. */}
        <m.div ref={frameRef} {...IN_VIEW} variants={FADE_UP} className='relative lg:col-span-8'>
          <div className='relative overflow-hidden rounded-[20px]'>
            <PhotoImg photo={BEFORE_AFTER.before} className='aspect-[16/10] w-full' />
            <m.div className='absolute inset-0' style={{ clipPath }}>
              <PhotoImg photo={BEFORE_AFTER.after} className='size-full' />
            </m.div>

            <div className='hidden sm:block' aria-hidden='true'>
              {BEFORE_AFTER_PINS.map((pin) => (
                <ShelfPin key={pin.after} position={position} {...pin} />
              ))}
            </div>

            <span className='pointer-events-none absolute top-4 left-4 rounded-full bg-[#FBFAF7]/85 px-3 py-1 text-[12px] tracking-wide text-[#1C1A17] uppercase backdrop-blur'>After</span>
            <span className='pointer-events-none absolute top-4 right-4 rounded-full bg-[#1C1A17]/70 px-3 py-1 text-[12px] tracking-wide text-[#FBFAF7] uppercase backdrop-blur'>Before</span>

            {/* Divider + handle */}
            <m.div className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#FBFAF7]' style={{ left: handleLeft }}>
              <span className='absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17] shadow-[0_8px_24px_rgba(0,0,0,0.35)]'>
                <svg viewBox='0 0 24 24' className='size-5' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                  <path d='m9 6-6 6 6 6M15 6l6 6-6 6' />
                </svg>
              </span>
            </m.div>
          </div>

          {/* The visit's afternoon as a drafting ruler; the marker rides with the handle. */}
          <div className='relative mt-4 h-10' aria-hidden='true'>
            <div className='absolute inset-x-0 top-0 h-3 border-r border-[#FBFAF7]/45' style={RULER_TICKS} />
            {RULER_LABELS.map((h, i) => (
              <span
                key={h.label}
                className={`absolute top-5 text-[12px] whitespace-nowrap text-[#FBFAF7]/50 tabular-nums ${i === 0 ? '' : i === RULER_LABELS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
                style={{ left: `${h.at}%` }}
              >
                {h.label}
              </span>
            ))}
            <m.span className='absolute -top-1 h-5 w-0.5 -translate-x-1/2 rounded-full bg-[#C9D3BC]' style={{ left: handleLeft }} />
          </div>

          <input
            type='range'
            min={0}
            max={100}
            defaultValue={BEFORE_AFTER_START}
            onPointerDown={stopHint}
            onInput={(e) => {
              stopHint();
              position.set(Number(e.currentTarget.value));
            }}
            aria-label='Compare before and after'
            className='absolute inset-0 size-full cursor-ew-resize opacity-0'
          />
        </m.div>

        {/* Live readouts beside the photo, so the numbers move in view while you drag. */}
        <m.dl
          {...IN_VIEW}
          variants={STAGGER}
          className='grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#FBFAF7]/12 pt-8 lg:col-span-4 lg:grid-cols-1 lg:content-between lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10'
        >
          <m.div variants={FADE_UP} className='flex flex-col gap-2'>
            <dt className='text-[13px] text-[#FBFAF7]/55'>Visit clock</dt>
            <m.dd className='order-first text-[40px] leading-none font-medium tracking-[-0.03em] text-[#C9D3BC] tabular-nums lg:text-[48px]'>{clock}</m.dd>
          </m.div>
          {BEFORE_AFTER_STATS.map((stat) => (
            <LiveStat key={stat.label} position={position} {...stat} />
          ))}
        </m.dl>
        </div>
      </div>
    </section>
  );
}

function RoomChecklist() {
  const [active, setActive] = useState(ROOMS_START);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Vertical tablist: arrow keys move focus and selection together, wrapping at the ends.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + ROOMS.length) % ROOMS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section aria-labelledby='rooms-title' className={`${SECTION} py-28 lg:py-28`}>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-6'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {ROOMS_HEADING.eyebrow}
          </m.p>
          <m.h2 id='rooms-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {ROOMS_HEADING.title}
          </m.h2>
        </div>
        <m.a variants={FADE_UP} href='#pricing' className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17] pb-0.5 text-[15px] text-[#1C1A17]'>
          See pricing
          <ArrowIcon />
        </m.a>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-14 grid items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-0'>
        <div role='tablist' aria-label='Rooms' aria-orientation='vertical' onKeyDown={onKeyDown} className='lg:col-span-5'>
          {ROOMS.map((r, i) => {
            const on = i === active;
            return (
              <button
                key={r.name}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`room-tab-${i}`}
                role='tab'
                type='button'
                aria-selected={on}
                aria-controls={`room-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className='group flex h-[60px] w-full items-center text-left focus-visible:outline-none sm:h-[76px] lg:h-[88px]'
              >
                <span
                  className={`size-2.5 shrink-0 rounded-full bg-[#5E6E4F] transition-[opacity,scale] duration-500 ${on ? 'opacity-100' : 'scale-0 opacity-0'}`}
                  aria-hidden='true'
                />
                <span
                  className={`ml-4 text-[48px] leading-none tracking-[-0.045em] transition-[color,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-visible:underline sm:text-[64px] lg:text-[76px] ${
                    on ? 'font-medium text-[#1C1A17]' : '-translate-x-6 text-[#1C1A17]/25 group-hover:text-[#1C1A17]/55'
                  }`}
                >
                  {r.name}
                </span>
                <span
                  className={`ml-4 text-[24px] text-[#1C1A17]/25 transition-[opacity,translate] duration-300 group-hover:translate-x-1 group-hover:text-[#1C1A17]/55 ${on ? 'opacity-0' : '-translate-x-6'}`}
                  aria-hidden='true'
                >
                  →
                </span>
                <span
                  className={`ml-6 hidden h-px flex-1 origin-left bg-[#5E6E4F] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block ${on ? 'scale-x-100' : 'scale-x-0'}`}
                  aria-hidden='true'
                />
              </button>
            );
          })}
        </div>

        <div className='lg:col-span-7'>
          {ROOMS.map((r, i) => (
            <div
              key={r.name}
              id={`room-panel-${i}`}
              role='tabpanel'
              aria-labelledby={`room-tab-${i}`}
              hidden={i !== active}
              className='border-y border-[#1C1A17]/12 py-8 lg:border-l lg:py-10 lg:pl-10'
            >
              <div className='grid gap-10 sm:grid-cols-2'>
                {(['edit', 'order'] as const).map((phase, p) => (
                  <div key={phase}>
                    <h3 className='text-[12px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>{ROOM_PHASES[phase]}</h3>
                    <ul className='mt-5 flex flex-col gap-4'>
                      {r[phase].map((item, j) => (
                        <li
                          key={item}
                          className='text-[18px] leading-snug tracking-[-0.01em] text-[#1C1A17] motion-safe:animate-item-in'
                          style={{ animationDelay: `${(p * 3 + j) * 60}ms` }}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </m.div>

      <p className='mt-10 text-[14px] text-[#4A463F]'>{ROOMS_HEADING.note}</p>
    </section>
  );
}

const BILLING = [
  { label: 'Recurring', value: true },
  { label: 'One-time', value: false },
];

function Pricing() {
  const [recurring, setRecurring] = useState(true);

  return (
    <section id='pricing' aria-labelledby='pricing-title' className={`${SECTION} py-28 lg:py-36`}>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-8'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {PRICING_HEADING.eyebrow}
          </m.p>
          <m.h2 id='pricing-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {PRICING_HEADING.title}{' '}
            <br />
            <em className={`${SERIF} font-normal tracking-[-0.01em] text-[#5E6E4F]`}>{PRICING_HEADING.accent}</em>
          </m.h2>
        </div>

        <m.div variants={FADE_UP} role='radiogroup' aria-label='Billing' className='relative grid grid-cols-2 rounded-full bg-[#F1ECE3] p-1'>
          <span
            className='absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#FBFAF7] shadow-[0_2px_8px_rgba(28,26,23,0.1)] motion-safe:transition-[translate] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]'
            style={{ translate: recurring ? '0 0' : '100% 0' }}
            aria-hidden='true'
          />
          {BILLING.map((opt) => (
            <button
              key={opt.label}
              type='button'
              role='radio'
              aria-checked={recurring === opt.value}
              onClick={() => setRecurring(opt.value)}
              className={`relative flex h-10 items-center justify-center gap-2 rounded-full px-5 text-[14px] transition-colors ${
                recurring === opt.value ? 'text-[#1C1A17]' : 'text-[#7A7368] hover:text-[#1C1A17]'
              }`}
            >
              {opt.label}
              {opt.value && <span className='rounded-full bg-[#DDE3D3] px-2 py-0.5 text-[11px] font-medium text-[#3E4A34]'>{RECURRING_DISCOUNT_LABEL}</span>}
            </button>
          ))}
        </m.div>
      </m.div>

      <m.ul
        {...IN_VIEW}
        variants={STAGGER}
        className='-mx-6 mt-12 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden'
      >
        {PRICING_PLANS.map((plan) => {
          const discounted = recurring && plan.recurring;
          const price = discounted ? plan.recurring : plan.oneTime;
          const dark = plan.featured;
          return (
            <m.li
              key={plan.name}
              variants={FADE_UP}
              className={`relative flex w-[85%] max-w-[380px] shrink-0 snap-start flex-col rounded-[24px] p-6 sm:p-8 lg:w-auto lg:max-w-none lg:p-8 ${
                dark ? 'bg-[#1C1A17] text-[#FBFAF7] max-lg:order-first' : 'bg-[#F1ECE3] text-[#1C1A17]'
              }`}
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex flex-col gap-2'>
                  <ScopePlan cells={plan.scope.cells} active dark={dark} />
                  <span className={`text-[12px] ${dark ? 'text-[#FBFAF7]/55' : 'text-[#7A7368]'}`}>{plan.scope.label}</span>
                </div>
                {dark && (
                  <span className='rounded-full bg-[#C9D3BC] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#1C1A17] uppercase'>Most booked</span>
                )}
              </div>

              <h3 className='mt-8 text-[26px] leading-none font-medium tracking-[-0.04em] lg:text-[28px]'>{plan.name}</h3>
              <p className={`mt-3 text-[14px] leading-relaxed ${dark ? 'text-[#FBFAF7]/70' : 'text-[#4A463F]'}`}>{plan.blurb}</p>

              <div className='mt-6 flex items-baseline gap-2'>
                <AnimatePresence mode='wait' initial={false}>
                  <m.span key={price} {...PRICE_SWAP} className='inline-block text-[44px] leading-none font-medium tracking-[-0.045em] tabular-nums lg:text-[48px]'>
                    {price}
                  </m.span>
                </AnimatePresence>
                <span className={`text-[14px] ${dark ? 'text-[#FBFAF7]/55' : 'text-[#7A7368]'}`}>{discounted ? '/ visit' : 'one visit'}</span>
              </div>
              <p className={`mt-2 h-5 text-[13px] ${dark ? 'text-[#FBFAF7]/45' : 'text-[#7A7368]'}`}>
                {discounted && (
                  <>
                    <s>{plan.oneTime}</s> one-time
                  </>
                )}
              </p>

              <ul className={`mt-5 flex flex-col gap-2.5 border-t pt-5 ${dark ? 'border-[#FBFAF7]/12' : 'border-[#1C1A17]/12'}`}>
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-3 text-[14px] ${dark ? 'text-[#FBFAF7]/85' : 'text-[#2E2B26]'}`}>
                    <CheckIcon className={`size-4 shrink-0 ${dark ? 'text-[#C9D3BC]' : 'text-[#5E6E4F]'}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <div className='mt-8 lg:mt-auto lg:pt-8'>
                <ArrowPillLink to='/book' tone={dark ? 'light' : 'dark'}>
                  Book {plan.name}
                </ArrowPillLink>
              </div>
            </m.li>
          );
        })}
      </m.ul>

      <p className='mt-10 text-[15px] text-[#4A463F]'>
        {PRICING_NOTE.text}{' '}
        <a href={PRICING_NOTE.href} className='text-[#1C1A17] underline underline-offset-4 hover:text-[#5E6E4F]'>
          {PRICING_NOTE.link}
        </a>
      </p>
    </section>
  );
}

function Reviews() {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const n = REVIEWS.length;
  const go = (step: number) => setActive((a) => (a + step + n) % n);

  return (
    <section id='reviews' aria-labelledby='reviews-title' className='scroll-mt-28 px-4'>
      <div ref={ref} className='group/rev mx-auto grid max-w-7xl gap-12 rounded-[28px] bg-[#F1ECE3] px-6 py-16 lg:grid-cols-12 lg:gap-10 lg:px-16 lg:py-24'>
        <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-col justify-between gap-10 lg:col-span-4'>
          <div>
            <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
              {REVIEWS_HEADING.eyebrow}
            </m.p>
            <m.h2 id='reviews-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px]'>
              <span className='flex items-center gap-5'>
                {REVIEWS_HEADING.title}
                <m.span variants={LINE_DRAW} className='h-px flex-1 origin-left bg-[#5E6E4F]/60' aria-hidden='true' />
              </span>{' '}
              {REVIEWS_HEADING.accent}
            </m.h2>
          </div>
          <m.div variants={FADE_UP}>
            <Link to={HERO_CTA.to} className='group inline-flex items-center gap-2 border-b border-[#1C1A17]/40 pb-0.5 text-[16px] text-[#1C1A17] hover:border-[#1C1A17]'>
              {HERO_CTA.label}
              <ArrowIcon />
            </Link>
          </m.div>
        </m.div>

        <m.div {...IN_VIEW} variants={FADE_UP} className='lg:col-span-8'>
          <div className='grid [&>*]:col-start-1 [&>*]:row-start-1'>
            {REVIEWS.map((review, i) => {
              const on = i === active;
              const lead = review.quote.endsWith(review.highlight) ? review.quote.slice(0, -review.highlight.length) : review.quote;
              const tail = lead === review.quote ? '' : review.highlight;
              return (
                <figure
                  key={i}
                  inert={!on}
                  className={`motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? 'opacity-100' : 'translate-y-3 opacity-0'}`}
                >
                  <blockquote className='text-[30px] leading-[1.12] font-medium tracking-[-0.035em] text-[#1C1A17] sm:text-[38px] lg:text-[46px]'>
                    {lead}
                    {tail && (
                      <span
                        className='bg-[linear-gradient(#C9D3BC,#C9D3BC)] bg-no-repeat [background-position:0_95%] motion-safe:transition-[background-size] motion-safe:delay-300 motion-safe:duration-1000 motion-safe:ease-[cubic-bezier(0.65,0,0.35,1)]'
                        style={{ backgroundSize: on ? '100% 0.14em' : '0% 0.14em' }}
                      >
                        {tail}
                      </span>
                    )}
                  </blockquote>
                  <figcaption className='mt-8 text-[16px] text-[#2E2B26]'>
                    <span className='font-medium text-[#1C1A17]'>{review.name}</span> · {review.detail}
                  </figcaption>
                </figure>
              );
            })}
          </div>

          <div className='mt-12 flex items-center gap-4 text-[15px] text-[#1C1A17] sm:gap-6'>
            <button type='button' onClick={() => go(-1)} className='group inline-flex items-center gap-1.5 hover:text-[#5E6E4F]'>
              <span className='transition-transform group-hover:-translate-x-0.5' aria-hidden='true'>←</span> Prev
            </button>
            <div className='flex flex-1 gap-2'>
              {REVIEWS.map((_, i) => (
                <button
                  key={i}
                  type='button'
                  onClick={() => setActive(i)}
                  aria-label={`Show review ${i + 1}`}
                  aria-current={i === active}
                  className='flex h-6 flex-1 items-center'
                >
                  <span className='relative h-[2px] w-full overflow-hidden rounded-full bg-[#1C1A17]/15'>
                    {i === active ? (
                      <span
                        key={active}
                        className={`absolute inset-0 origin-left bg-[#1C1A17] motion-reduce:scale-x-100 group-focus-within/rev:[animation-play-state:paused] group-hover/rev:[animation-play-state:paused] ${
                          inView ? 'motion-safe:animate-progress' : 'scale-x-0'
                        }`}
                        style={{ animationDuration: `${REVIEW_AUTOPLAY_MS}ms` }}
                        onAnimationEnd={() => go(1)}
                        aria-hidden='true'
                      />
                    ) : (
                      <span className={`absolute inset-0 origin-left bg-[#1C1A17] ${i < active ? '' : 'scale-x-0'}`} aria-hidden='true' />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <span className='text-[#4A463F] tabular-nums' aria-live='polite'>
              {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </span>
            <button type='button' onClick={() => go(1)} className='group inline-flex items-center gap-1.5 hover:text-[#5E6E4F]'>
              Next <span className='transition-transform group-hover:translate-x-0.5' aria-hidden='true'>→</span>
            </button>
          </div>
        </m.div>
      </div>
    </section>
  );
}

const FAQ_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, 
    acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const qLabel = (i: number) => `Q.${String(i + 1).padStart(2, '0')}`;

function Faq() {
  return (
    <section id='faq' aria-labelledby='faq-title' className={`${SECTION} grid gap-14 py-28 lg:grid-cols-12 lg:gap-x-10 lg:py-36`}>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: FAQ_SCHEMA }} />

      <m.div {...IN_VIEW} variants={STAGGER} className='lg:col-span-4'>
        <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
          {FAQ_HEADING.eyebrow}
        </m.p>
        <m.h2 id='faq-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
          {FAQ_HEADING.title}{' '}
          <em className={`${SERIF} font-normal tracking-[-0.01em] text-[#5E6E4F]`}>{FAQ_HEADING.accent}</em>
        </m.h2>
        <m.p variants={FADE_UP} className='mt-6 max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {FAQ_HEADING.aside}
        </m.p>
        <m.ul variants={FADE_UP} className='mt-10 grid gap-3.5 border-t border-[#1C1A17]/12 pt-8 sm:grid-cols-2 lg:grid-cols-1'>
          {FAQ_PROMISES.map((p) => (
            <li key={p} className='flex items-center gap-3 text-[15px] text-[#2E2B26]'>
              <span className='grid size-6 shrink-0 place-items-center rounded-full bg-[#DDE3D3] text-[#3E4A34]'>
                <CheckIcon className='size-3.5' />
              </span>
              {p}
            </li>
          ))}
        </m.ul>
      </m.div>

      <m.div
        {...IN_VIEW}
        variants={STAGGER}
        className='border-t border-[#1C1A17]/12 transition-[border-color] duration-500 lg:col-span-7 lg:col-start-6 [&:has(>[open]:first-child)]:border-transparent [&:has([open])>details:not([open]):not(:hover)_h3]:text-[#1C1A17]/40'
      >
        {FAQS.map((faq, i) => (
          <m.details
            key={faq.q}
            variants={FADE_UP}
            name='faq'
            className='group relative rounded-[20px] transition-colors duration-500 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[#1C1A17]/12 after:transition-opacity after:duration-500 open:bg-[#F1ECE3] open:after:opacity-0 [&:has(+[open])]:after:opacity-0 [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-hidden motion-safe:[&::details-content]:[transition:height_550ms_cubic-bezier(0.16,1,0.3,1),content-visibility_550ms_allow-discrete] open:[&::details-content]:h-auto'
          >
            <summary className='grid cursor-pointer list-none grid-cols-[1fr_auto] items-start gap-x-4 gap-y-3 rounded-[20px] px-4 py-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#5E6E4F] sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-6 sm:px-6 sm:py-7 [&::-webkit-details-marker]:hidden'>
              <span className='col-start-1 row-start-1 inline-flex w-14 justify-center justify-self-start rounded-[4px] border border-dashed border-[#1C1A17]/25 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#7A7368] tabular-nums transition-[background-color,color,border-color,rotate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-open:-rotate-3 group-open:border-solid group-open:border-[#1C1A17] group-open:bg-[#1C1A17] group-open:text-[#FBFAF7] sm:mt-2'>
                {qLabel(i)}
              </span>
              <h3 className='col-start-1 row-start-2 text-[19px] leading-snug font-medium tracking-[-0.025em] text-[#1C1A17] transition-colors duration-500 sm:col-start-2 sm:row-start-1 sm:text-[24px] lg:text-[26px]'>
                {faq.q}
              </h3>
              <span className='col-start-2 row-span-2 row-start-1 grid size-10 place-items-center self-center rounded-full border border-[#1C1A17]/15 text-[#1C1A17] transition-[background-color,color,border-color,rotate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-[#1C1A17]/40 group-open:rotate-180 group-open:border-[#1C1A17] group-open:bg-[#1C1A17] group-open:text-[#FBFAF7] sm:col-start-3 sm:row-span-1 sm:self-start'>
                <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
                  <path d='M5 12h14' />
                  <path d='M12 5v14' className='origin-center transition-transform duration-500 [transform-box:fill-box] group-open:scale-y-0' />
                </svg>
              </span>
            </summary>
            <p className='max-w-xl px-4 pb-8 text-[16px] leading-relaxed text-[#4A463F] group-open:motion-safe:animate-answer-in sm:pr-6 sm:pl-[6.5rem] sm:text-[17px]'>
              {faq.a}
            </p>
          </m.details>
        ))}
      </m.div>
    </section>
  );
}

export const LandingBody = () => {
  return (
    // LazyMotion + m: animation features load in a separate chunk after first paint.
    // reducedMotion='user': OS "reduce motion" keeps fades but drops movement.
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion='user'>
        <Services />
        <BeforeAfter />
        <HowItWorks />
        <RoomChecklist />
        <Pricing />
        <Reviews />
        <Faq />
      </MotionConfig>
    </LazyMotion>
  );
};
