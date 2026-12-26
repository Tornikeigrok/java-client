import { useRef, useState, type CSSProperties } from 'react';
import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { StepDrawing } from './utils/step-drawing';
import { FADE_UP, IN_VIEW, STAGGER, STEPS, STEPS_HEADING, STEP_RISE_PX } from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { STEP_SCENES } from './constants/landing-steps-constants';

// The route is five straight segments: tread, riser down, tread, riser up, tread. Each draws over its share of the
// scroll, weighted by its rough on-screen length (a tread is a third of the row, a riser is STEP_RISE_PX tall).
const TREAD = 400;
const LENGTHS = [TREAD, STEP_RISE_PX, TREAD, STEP_RISE_PX, TREAD];
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);
const RANGES = LENGTHS.map((len, i) => {
  const start = LENGTHS.slice(0, i).reduce((a, b) => a + b, 0) / TOTAL;
  return [start, start + len / TOTAL];
});
// Where each step's dot sits on the route (start of its tread, nudged in): the step lights up once the ink gets there.
const REACH = [0, 2, 4].map((seg) => RANGES[seg][0] + 0.02);

// Treads are horizontal, risers vertical. Riser 1 inks downward, riser 2 upward, so the line always runs forward.
const SEGMENTS: { className: string; axis: 'x' | 'y'; low?: boolean; tall?: boolean }[] = [
  { className: 'top-0 left-0 h-[1.5px] w-1/3 origin-left', axis: 'x' },
  { className: 'top-0 left-1/3 w-[1.5px] origin-top', axis: 'y', tall: true },
  { className: 'left-1/3 h-[1.5px] w-1/3 origin-left', axis: 'x', low: true },
  { className: 'top-0 left-2/3 w-[1.5px] origin-bottom', axis: 'y', tall: true },
  { className: 'top-0 left-2/3 h-[1.5px] w-1/3 origin-left', axis: 'x' },
];

// One straight piece of the route: a faint pencil track, with the ink scaled over it by scroll (transform only).
function Segment({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const seg = SEGMENTS[index];
  const scale = useTransform(progress, RANGES[index], [0, 1]);
  const box = { top: seg.low ? STEP_RISE_PX : undefined, height: seg.tall ? STEP_RISE_PX + 1.5 : undefined };
  return (
    <>
      <span className={`absolute bg-[#1C1A17]/12 ${seg.className}`} style={box} />
      <m.span className={`absolute bg-[#1C1A17] ${seg.className}`} style={{ ...box, [seg.axis === 'x' ? 'scaleX' : 'scaleY']: scale }} />
    </>
  );
}

export function HowItWorks() {
  const routeRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: routeRef, offset: ['start 85%', 'end 60%'] });
  const drawn = useMotionValue(1);
  const [reached, setReached] = useState(0);

  // Re-renders only when a step is crossed (same value = no render), not on every scroll frame.
  useMotionValueEvent(scrollYProgress, 'change', (p) => setReached(REACH.filter((r) => p >= r).length));
  const lit = reduceMotion ? STEPS.length : reached;
  const progress = reduceMotion ? drawn : scrollYProgress;

  return (
    <section id='how-it-works' aria-labelledby='how-it-works-title' className='scroll-mt-28 px-4'>
      <div className='mx-auto mt-32 mb-32 max-w-7xl rounded-[28px] bg-[#F1ECE3] px-6 py-16 lg:px-12 lg:py-20'>
        <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap-reverse items-start justify-between gap-6'>
          <m.h2
            id='how-it-works-title'
            variants={FADE_UP}
            className='text-[56px] leading-[0.92] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[80px] lg:text-[104px]'
          >
            {/* The space keeps the words apart for crawlers and screen readers; <br> alone joins them. */}
            {STEPS_HEADING.title}{' '}
            <br />
            {STEPS_HEADING.accent}
          </m.h2>
          <m.p variants={FADE_UP} className='text-[20px] tracking-[-0.01em] text-[#5E6E4F] lg:pt-4 lg:text-[24px]'>
            {STEPS_HEADING.eyebrow}
          </m.p>
        </m.div>

        <div ref={routeRef} className='relative mt-16 md:mt-40'>
          <div className='pointer-events-none absolute inset-0 hidden md:block' aria-hidden='true'>
            {SEGMENTS.map((_, i) => (
              <Segment key={i} progress={progress} index={i} />
            ))}
          </div>

          <ol className='grid gap-12 md:grid-cols-3 md:gap-0'>
            {STEPS.map((step, i) => {
              const on = i < lit;
              return (
                <li
                  key={step.title}
                  // The middle step sits on the lower tread (--rise). Mobile: a plain vertical rule instead of the route.
                  className='relative border-l border-[#1C1A17]/15 pl-6 md:border-l-0 md:pt-[calc(var(--rise,0px)+1.75rem)] md:pr-10'
                  style={i === 1 ? ({ '--rise': `${STEP_RISE_PX}px` } as CSSProperties) : undefined}
                >
                  <span
                    className={`absolute top-[7px] left-0 size-3 -translate-x-1/2 rounded-full border-[1.5px] transition-colors duration-500 md:top-[var(--rise,0px)] md:left-6 md:-translate-y-1/2 ${
                      on ? 'border-[#1C1A17] bg-[#1C1A17]' : 'border-[#1C1A17]/30 bg-[#F1ECE3]'
                    }`}
                    aria-hidden='true'
                  />

                  <div className={`transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-40'}`}>
                    <p className='flex items-baseline gap-3 text-[13px]'>
                      <span className='font-medium text-[#1C1A17] tabular-nums'>{String(i + 1).padStart(2, '0')}</span>
                      <span className='text-[#5E6E4F]'>{step.meta}</span>
                    </p>
                    <h3 className='mt-4 text-[32px] leading-[1] font-medium tracking-[-0.04em] text-[#1C1A17] lg:text-[40px]'>{step.title}</h3>
                    <p className='mt-4 max-w-xs text-[16px] leading-relaxed text-[#2E2B26]'>{step.body}</p>
                  </div>

                  {/* Desktop: stands on this step's tread. Mobile: below the text, on a short floor line of its own. */}
                  <StepDrawing
                    scene={STEP_SCENES[i]}
                    on={on}
                    className='mt-8 border-b border-[#1C1A17]/25 md:absolute md:right-10 md:bottom-[calc(100%-var(--rise,0px))] md:mt-0 md:border-b-0'
                  />
                </li>
              );
            })}
          </ol>
        </div>

        <div className='mt-16 flex justify-end md:mt-10'>
          <ArrowPillLink to={HERO_CTA.to}>{HERO_CTA.label}</ArrowPillLink>
        </div>
      </div>
    </section>
  );
}
