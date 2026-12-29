import { useEffect, useRef, useState } from 'react';
import { m, useMotionValueEvent, useScroll } from 'motion/react';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { PHRASES, PHRASES_HEADING, PHRASE_SETTLES_AT, WALK } from './constants/landing-phrases-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { locate, TIMELINE_SCREENS } from './utils/phrase-timeline';
import { startStrokeField } from './utils/stroke-field';

const FIGURE_NAMES = PHRASES.map(({ figure }) => figure);
const FADE = 'motion-safe:transition-[opacity,translate] motion-safe:duration-900 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';

function Phrase({ index, active, settled }: { index: number; active: boolean; settled: boolean }) {
  const { said, now, service } = PHRASES[index];
  const shown = active && settled;
  const reveal = `${FADE} ${shown ? 'motion-safe:delay-150' : 'translate-y-8 opacity-0'}`;
  return (
    <li data-active={active} data-settled={shown} className='flex flex-col justify-end'>
      <h3 className='grid items-end text-balance [&>*]:col-start-1 [&>*]:row-start-1'>
        <span
          className={`text-[min(13vw,7.5svh)] leading-[0.96] font-medium tracking-[-0.05em] lg:text-[min(6vw,11svh)] ${FADE} ${active && !settled ? '' : `opacity-0 ${shown ? '-translate-y-8' : 'translate-y-8'}`}`}
        >
          {said}
        </span>{' '}
        <span className={`font-serif text-[min(15vw,8.5svh)] leading-[0.92] tracking-[-0.025em] lg:text-[min(7vw,12.5svh)] ${reveal}`}>{now}</span>
      </h3>
      <p className={`mt-6 text-[15px] text-[#FBFAF7]/70 lg:mt-8 ${reveal}`}>
        <span className='font-medium text-[#FBFAF7]'>{service.name}</span> · {service.price}
      </p>
    </li>
  );
}

export function ThingsYouSay() {
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState(0);
  const [settled, setSettled] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const now = locate(p);
    setScene(now.scene);
    setSettled(now.local >= PHRASE_SETTLES_AT);
    setLeaving(now.walk > 0.02);
  });

  useEffect(() => startStrokeField(canvasRef.current!, panelRef.current!, FIGURE_NAMES, () => scrollYProgress.get()), [scrollYProgress]);

  return (
    <section aria-labelledby='things-you-say-title' className='pt-28 lg:pt-36' style={{ marginBottom: `${-WALK.overlapScreens * 100}svh` }}>
      <m.div {...IN_VIEW} variants={STAGGER} className='mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6 lg:px-10'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {PHRASES_HEADING.eyebrow}
          </m.p>
          <m.h2 id='things-you-say-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {PHRASES_HEADING.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{PHRASES_HEADING.accent}</em>
          </m.h2>
        </div>
        <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {PHRASES_HEADING.aside}
        </m.p>
      </m.div>

      <div ref={trackRef} className='relative mt-12 px-4 lg:mt-16' style={{ height: `${100 + TIMELINE_SCREENS * 100}svh` }}>
        <div ref={panelRef} className='sticky top-4 h-[calc(100svh-2rem)] overflow-hidden rounded-[28px] bg-[#1D2219] text-[#FBFAF7] data-through:bg-[#FBFAF7]'>
          <canvas ref={canvasRef} className='absolute inset-0 size-full' aria-hidden='true' />
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${leaving ? 'opacity-0' : ''} bg-[linear-gradient(to_top,#1D2219_48%,transparent_66%)] lg:bg-[linear-gradient(to_right,rgba(29,34,25,0.94)_24%,transparent_48%)]`}
            aria-hidden='true'
          />
          <div
            inert={leaving}
            className={`pointer-events-none relative flex h-full flex-col justify-end px-6 pb-7 transition-opacity duration-500 lg:w-[45%] lg:px-12 lg:pb-12 ${leaving ? 'opacity-0' : ''}`}
          >
            <ol className='grid [&>*]:col-start-1 [&>*]:row-start-1'>
              {PHRASES.map((phrase, i) => (
                <Phrase key={phrase.said} index={i} active={i === scene} settled={settled} />
              ))}
            </ol>
            <div className='pointer-events-auto mt-6 self-start lg:mt-9'>
              <ArrowPillLink to={HERO_CTA.to} tone='light'>
                {HERO_CTA.label}
              </ArrowPillLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
