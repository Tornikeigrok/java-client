import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { m } from 'motion/react';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import { ANSWERS, ANSWER_LABELS, HARD_THINGS, HARD_THINGS_HEADING, HARD_THINGS_LABELS, type Answer } from './constants/landing-hard-things-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';

const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
// Every state of a panel shares one grid cell, so all the copy stays in the page and nothing changes height.
const STACK = 'grid [&>*]:col-start-1 [&>*]:row-start-1';
const shown = (on: boolean) => `motion-safe:transition-[opacity,translate,visibility] ${EASE} ${on ? '' : 'invisible translate-y-2 opacity-0'}`;

type Answers = Partial<Record<number, Answer>>;

// The six things on one long shelf (two on phones). The picked one lifts off it; a decided one gets its tag hung underneath.
function Shelf({ active, answers, onPick }: { active: number; answers: Answers; onPick: (i: number) => void }) {
  return (
    <ul aria-label={HARD_THINGS_LABELS.shelf} className='grid grid-cols-3 gap-y-8 lg:grid-cols-6'>
      {HARD_THINGS.map((thing, i) => {
        const on = i === active;
        const answer = answers[i];
        return (
          <li key={thing.name}>
            <button type='button' aria-pressed={on} onClick={() => onPick(i)} className='group flex w-full cursor-pointer flex-col items-center outline-none'>
              <span className='relative block w-full px-[5%] lg:max-w-56'>
                <span
                  className={`absolute inset-x-[10%] bottom-0 h-2 rounded-[50%] bg-[#1C1A17]/45 blur-[5px] transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-40'}`}
                  aria-hidden='true'
                />
                <img
                  src={thing.image}
                  alt=''
                  width={200}
                  height={200}
                  loading='lazy'
                  decoding='async'
                  className={`relative aspect-square w-full origin-bottom motion-safe:transition-[opacity,transform] ${EASE} ${
                    on ? '-translate-y-3 scale-[1.1]' : 'opacity-75 group-hover:-translate-y-1 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                />
              </span>
              <span className='h-3 w-full bg-[linear-gradient(#EBCDA9,#D6B189_35%,#B98F65)] shadow-[0_10px_14px_-6px_rgba(28,26,23,0.28)]' aria-hidden='true' />
              <span
                className={`mt-5 flex min-h-[2.5em] items-start px-1.5 text-center text-[13px] leading-tight underline-offset-4 transition-colors duration-500 group-focus-visible:underline sm:text-[15px] ${
                  on ? 'font-medium text-[#1C1A17]' : 'text-[#4A463F] group-hover:text-[#1C1A17]'
                }`}
              >
                {thing.name}
              </span>
              <span className='flex h-7 items-center'>
                {answer && (
                  // Keyed by answer, so changing your mind hangs a fresh tag.
                  <span key={answer} className='rounded-[4px] bg-[#3E4A34] px-2 py-1 text-[11px] leading-none font-medium whitespace-nowrap text-[#FBFAF7] motion-safe:animate-item-in sm:text-[12px]'>
                    {thing[answer].verdict}
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// The organizer's hang tag: blank until you answer, then it reads the verdict, the rule and where the thing lives.
function HangTag({ thing, answer }: { thing: (typeof HARD_THINGS)[number]; answer?: Answer }) {
  return (
    <div className='relative pt-8'>
      <svg viewBox='0 0 80 72' className='absolute top-0 left-1/2 z-10 h-[72px] w-20 -translate-x-1/2' fill='none' aria-hidden='true'>
        <circle cx='40' cy='58' r='9' className='fill-[#FBFAF7] stroke-[#5E6E4F]' strokeWidth='4' />
        <path d='M40 58C30 40 14 26 18 12S44 2 46 16S42 44 40 58' className='stroke-[#1C1A17]' strokeWidth='1.5' strokeLinecap='round' />
      </svg>
      <div
        aria-live='polite'
        className={`${STACK} rounded-b-[24px] bg-[#F1ECE3] px-6 pt-20 pb-8 [clip-path:polygon(2.75rem_0,calc(100%-2.75rem)_0,100%_2.75rem,100%_100%,0_100%,0_2.75rem)] sm:px-8`}
      >
        <div className={`flex flex-col justify-between gap-8 ${shown(!answer)}`}>
          <p className='text-[16px] text-[#5F594F]'>{HARD_THINGS_LABELS.blank}</p>
          <span className='flex flex-col gap-8 pb-3' aria-hidden='true'>
            <span className='border-b border-dashed border-[#1C1A17]/25' />
            <span className='border-b border-dashed border-[#1C1A17]/25' />
            <span className='w-2/3 border-b border-dashed border-[#1C1A17]/25' />
          </span>
        </div>
        {ANSWERS.map((a) => (
          <div key={a} className={`flex flex-col ${shown(a === answer)}`}>
            <h4 className='text-[40px] leading-none font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[44px]'>{thing[a].verdict}</h4>
            <p className='mt-4 mb-6 text-[16px] leading-relaxed text-[#2E2B26]'>{thing[a].rule}</p>
            <p className='mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-dashed border-[#1C1A17]/25 pt-4 text-[14px]'>
              <span className='text-[#5F594F]'>{HARD_THINGS_LABELS.home}</span>
              <span className='font-medium text-[#1C1A17]'>{thing[a].home}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HardThings() {
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const questions = useRef<(HTMLHeadingElement | null)[]>([]);

  const total = HARD_THINGS.length;
  const decided = Object.keys(answers).length;
  // The next undecided thing after this one, wrapping around the shelf; undefined once all are decided.
  const next = HARD_THINGS.map((_, i) => (active + 1 + i) % total).find((i) => i !== active && !answers[i]);

  // The Next button goes inert with its panel, so focus moves on to the new question instead of being lost.
  const goTo = (i: number) => {
    flushSync(() => setActive(i));
    questions.current[i]?.focus({ preventScroll: true });
  };

  return (
    <section id='hard-things' aria-labelledby='hard-things-title' className='mx-auto max-w-7xl scroll-mt-28 px-4 py-28 lg:py-36'>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-6 px-2 lg:px-6'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {HARD_THINGS_HEADING.eyebrow}
          </m.p>
          <m.h2 id='hard-things-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {HARD_THINGS_HEADING.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{HARD_THINGS_HEADING.accent}</em>
          </m.h2>
        </div>
        <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {HARD_THINGS_HEADING.aside}
        </m.p>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-12 rounded-[28px] bg-[#E6E7D7] px-3 pt-12 pb-5 sm:px-6 lg:mt-16 lg:px-10 lg:pt-16'>
        <Shelf active={active} answers={answers} onPick={setActive} />
      </m.div>

      <div className={`${STACK} mt-12 px-2 lg:mt-16 lg:px-6`}>
        {HARD_THINGS.map((thing, i) => {
          const answer = answers[i];
          return (
            <div key={thing.name} inert={i !== active} className={`grid items-center gap-10 lg:grid-cols-12 lg:gap-12 motion-safe:transition-[opacity,translate] ${EASE} ${i === active ? '' : 'translate-y-2 opacity-0'}`}>
              <div className='lg:col-span-7'>
                <h3
                  ref={(el) => {
                    questions.current[i] = el;
                  }}
                  tabIndex={-1}
                  className='font-serif text-[46px] leading-[1] tracking-[-0.02em] text-balance text-[#1C1A17] outline-none sm:text-[64px] lg:text-[80px]'
                >
                  {thing.question}
                </h3>
                <div className='mt-8 flex flex-wrap items-center gap-3 lg:mt-10'>
                  {ANSWERS.map((a) => (
                    <button
                      key={a}
                      type='button'
                      aria-pressed={a === answer}
                      onClick={() => setAnswers((now) => ({ ...now, [i]: a }))}
                      className={`h-12 min-w-24 cursor-pointer rounded-full border px-7 text-[16px] font-medium transition-[background-color,color,border-color,scale] duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] active:scale-[0.97] ${
                        a === answer ? 'border-[#1C1A17] bg-[#1C1A17] text-[#FBFAF7]' : 'border-[#1C1A17]/25 text-[#1C1A17] hover:border-[#1C1A17]'
                      }`}
                    >
                      {ANSWER_LABELS[a]}
                    </button>
                  ))}
                  {answer && next !== undefined && (
                    <button
                      type='button'
                      onClick={() => goTo(next)}
                      className='ml-3 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17] motion-safe:animate-item-in'
                    >
                      {HARD_THINGS_LABELS.next} <span aria-hidden='true'>→</span>
                    </button>
                  )}
                </div>
              </div>
              <div className='lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[36rem]'>
                <HangTag thing={thing} answer={answer} />
              </div>
            </div>
          );
        })}
      </div>

      <div className='mx-2 mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-[#1C1A17]/12 pt-6 lg:mx-6 lg:mt-16'>
        <p className='text-[15px] text-[#4A463F] tabular-nums'>
          {decided === total ? HARD_THINGS_LABELS.done : `${decided} of ${total} ${HARD_THINGS_LABELS.decided}`}
        </p>
        <ArrowPillLink to={HERO_CTA.to}>{HERO_CTA.label}</ArrowPillLink>
      </div>
    </section>
  );
}
