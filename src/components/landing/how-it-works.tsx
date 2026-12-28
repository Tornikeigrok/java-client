import { useRef, useState, type CSSProperties } from 'react';
import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { StepDrawing } from './utils/step-drawing';
import { FADE_UP, IN_VIEW, STAGGER, STEPS, STEPS_HEADING, STEP_TREADS_PX } from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { STEP_SCENES } from './constants/landing-steps-constants';

const TREAD = 400;
const RISE = STEP_TREADS_PX[0] - STEP_TREADS_PX[1];
const LENGTHS = [TREAD, RISE, TREAD, RISE, TREAD];
const TOTAL = LENGTHS.reduce((a, b) => a + b, 0);
const RANGES = LENGTHS.map((len, i) => {
  const start = LENGTHS.slice(0, i).reduce((a, b) => a + b, 0) / TOTAL;
  return [start, start + len / TOTAL];
});
// Where each step's dot sits on the route (start of its tread, nudged in): the step lights up once the ink gets there.
const REACH = [0, 2, 4].map((seg) => RANGES[seg][0] + 0.02);

const LINE_PX = 1.5;
const rem = (px: number) => `${px / 16}rem`;
const SEGMENTS = STEP_TREADS_PX.flatMap((top, i) => {
  const left = `${(i / STEP_TREADS_PX.length) * 100}%`;
  const tread = { axis: 'scaleX', origin: 'origin-left', box: { left, top: rem(top), height: rem(LINE_PX), width: `${100 / STEP_TREADS_PX.length}%` } };
  const riser = { axis: 'scaleY', origin: 'origin-bottom', box: { left, top: rem(top), width: rem(LINE_PX), height: rem(RISE + LINE_PX) } };
  return i ? [riser, tread] : [tread];
});

function Segment({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const { axis, origin, box } = SEGMENTS[index];
  const scale = useTransform(progress, RANGES[index], [0, 1]);
  return (
    <>
      <span className='absolute bg-[#1C1A17]/12' style={box} />
      <m.span className={`absolute bg-[#1C1A17] ${origin}`} style={{ ...box, [axis]: scale }} />
    </>
  );
}

export function HowItWorks() {
  const routeRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: routeRef, offset: ['start 85%', 'end 80%'] });
  const drawn = useMotionValue(1);
  const [reached, setReached] = useState(0);

  // Re-renders only when a step is crossed (same value = no render), not on every scroll frame.
  useMotionValueEvent(scrollYProgress, 'change', (p) => setReached(REACH.filter((r) => p >= r).length));
  const lit = reduceMotion ? STEPS.length : reached;
  const progress = reduceMotion ? drawn : scrollYProgress;

  return (
    <section id='how-it-works' aria-labelledby='how-it-works-title' className='scroll-mt-28 px-4'>
      <div ref={routeRef} className='relative mx-auto my-24 max-w-7xl overflow-hidden rounded-[28px] bg-[#F1ECE3] px-6 py-14 lg:my-28 lg:p-0'>
        <div className='pointer-events-none absolute inset-0 hidden lg:block' aria-hidden='true'>
          {STEP_TREADS_PX.map((top, i) => (
            <span key={top} className='absolute bottom-0 w-[33.4%] bg-[#E6E7D7]' style={{ top: rem(top), left: `${(i / STEP_TREADS_PX.length) * 100}%` }} />
          ))}
          {SEGMENTS.map((_, i) => (
            <Segment key={i} progress={progress} index={i} />
          ))}
        </div>

        <m.div {...IN_VIEW} variants={STAGGER} className='lg:absolute lg:top-14 lg:left-12'>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {STEPS_HEADING.eyebrow}
          </m.p>
          <m.h2
            id='how-it-works-title'
            variants={FADE_UP}
            className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px] xl:text-[64px]'
          >
            {/* The space keeps the words apart for crawlers and screen readers; <br> alone joins them. */}
            {STEPS_HEADING.title}{' '}
            <br />
            {STEPS_HEADING.accent}
          </m.h2>
        </m.div>

        <ol className='relative mt-12 grid gap-12 lg:mt-0 lg:grid-cols-3 lg:gap-0 lg:pb-14'>
          {STEPS.map((step, i) => {
            const on = i < lit;
            return (
              <li
                key={step.title}
                data-active={on}
                className='relative border-l border-[#1C1A17]/15 pl-6 lg:border-l-0 lg:pt-[calc(var(--tread)+1.75rem)] lg:pr-8 lg:pl-12'
                style={{ '--tread': rem(STEP_TREADS_PX[i]) } as CSSProperties}
              >
                <span
                  className={`absolute top-[7px] left-0 size-3 -translate-x-1/2 rounded-full border-[1.5px] transition-colors duration-500 lg:top-(--tread) lg:left-[54px] lg:-translate-y-1/2 ${
                    on ? 'border-[#1C1A17] bg-[#1C1A17]' : 'border-[#A9A59B] bg-[#F1ECE3]'
                  }`}
                  aria-hidden='true'
                />

                <div className={`transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-40'}`}>
                  <p className='flex items-baseline gap-3 text-[13px]'>
                    <span className='font-medium text-[#1C1A17] tabular-nums'>{String(i + 1).padStart(2, '0')}</span>
                    <span className='text-[#4F5E42]'>{step.meta}</span>
                  </p>
                  <h3 className='mt-3 text-[28px] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-[#1C1A17] lg:text-[32px]'>{step.title}</h3>
                  <p className='mt-3 max-w-xs text-[16px] leading-relaxed text-[#2E2B26]'>{step.body}</p>
                </div>

                <StepDrawing
                  scene={STEP_SCENES[i]}
                  on={on}
                  className='mt-8 border-b border-[#1C1A17]/25 md:absolute md:right-0 md:bottom-0 md:mt-0 lg:right-8 lg:bottom-[calc(100%-var(--tread))] lg:border-b-0'
                />
              </li>
            );
          })}
        </ol>

        <div className='mt-12 flex lg:absolute lg:right-12 lg:bottom-12 lg:mt-0'>
          <ArrowPillLink to={HERO_CTA.to}>{HERO_CTA.label}</ArrowPillLink>
        </div>
      </div>
    </section>
  );
}
