import { useRef, useState } from 'react';
import { m, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { Thread } from './utils/thread';
import { FADE_UP, IN_VIEW, STAGGER, STEPS, STEPS_HEADING } from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { STEP_REACH } from './constants/landing-steps-constants';

const GLIDE = { stiffness: 110, damping: 24, restDelta: 0.0002, restSpeed: 0.001 };
const COLUMNS = 'mx-auto w-full max-w-7xl px-6 lg:grid lg:grid-cols-3 lg:gap-x-12 lg:px-10';

export function HowItWorks() {
  const routeRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: routeRef, offset: ['start 75%', 'end 85%'] });
  const furthest = useMotionValue(0);
  const smoothed = useSpring(furthest, GLIDE);
  const drawn = useMotionValue(1);
  const [reached, setReached] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (p <= furthest.get()) return;
    furthest.set(p);
    setReached(STEP_REACH.filter((r) => p >= r).length);
  });
  const lit = reduceMotion ? STEPS.length : reached;
  const progress = reduceMotion ? drawn : smoothed;

  return (
    <section id='how-it-works' aria-labelledby='how-it-works-title' className='scroll-mt-28 overflow-x-clip pt-28 pb-12 lg:pt-36 lg:pb-16'>
      <div ref={routeRef}>
        <div className='relative lg:aspect-[1440/420]'>
          <Thread layout='wide' progress={progress} className='absolute inset-0 hidden lg:block' />
          <div className={`relative lg:h-full ${COLUMNS}`}>
            <m.div {...IN_VIEW} variants={STAGGER} className='lg:col-start-3 lg:self-end lg:pb-[calc(6.25vw+1.5rem)]'>
              <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
                {STEPS_HEADING.eyebrow}
              </m.p>
              <m.h2
                id='how-it-works-title'
                variants={FADE_UP}
                className='mt-4 text-[52px] leading-[0.92] font-medium tracking-[-0.045em] whitespace-nowrap text-[#1C1A17] sm:text-[64px] lg:text-[clamp(3.5rem,5.4vw,7rem)]'
              >
                {STEPS_HEADING.title}{' '}
                <br />
                <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{STEPS_HEADING.accent}</em>
              </m.h2>
            </m.div>
          </div>
        </div>

        <div className='relative mt-14 lg:mt-6'>
          <Thread layout='tall' progress={progress} className='absolute inset-y-0 left-3 w-[104px] lg:hidden' />
          <ol className={`relative grid gap-16 max-lg:pl-[8.25rem] ${COLUMNS}`}>
            {STEPS.map((step, i) => {
              const on = i < lit;
              return (
                <li key={step.title} data-active={on} className={`transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-35'}`}>
                  <p className='flex items-baseline gap-3 text-[14px]'>
                    <span className='font-medium text-[#1C1A17] tabular-nums'>{String(i + 1).padStart(2, '0')}</span>
                    <span className='text-[#4F5E42]'>{step.meta}</span>
                  </p>
                  <h3 className='mt-3 text-[28px] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-[#1C1A17] lg:text-[34px]'>{step.title}</h3>
                  <p className='mt-4 max-w-sm text-[16px] leading-relaxed text-[#2E2B26] lg:text-[17px]'>{step.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className={`mt-14 max-lg:pl-[8.25rem] lg:mt-12 ${COLUMNS}`}>
        <div className='lg:col-start-3'>
          <ArrowPillLink to={HERO_CTA.to}>{HERO_CTA.label}</ArrowPillLink>
        </div>
      </div>
    </section>
  );
}
