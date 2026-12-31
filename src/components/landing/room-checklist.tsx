import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { m, useInView } from 'motion/react';
import { Link } from 'react-router';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { FADE_UP, IN_VIEW, ROOMS, ROOMS_HEADING, ROOMS_START, ROOM_AUTOPLAY_MS, ROOM_PHASES, STAGGER } from './constants/landing-body-constants';
import { ArrowIcon } from './utils/icons';
import { sortLetters } from './utils/sort-letters';

const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';
const STACK = 'grid [&>*]:col-start-1 [&>*]:row-start-1';
const EYEBROW = 'font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase';
const STEP_BY_KEY: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
const LAST = ROOMS.length - 1;

function RoomWord({ active }: { active: number }) {
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const shown = useRef(active);

  useLayoutEffect(() => {
    const from = words.current[shown.current];
    const to = words.current[active];
    if (!from || !to || from === to) return;
    shown.current = active;
    return sortLetters(from, to);
  }, [active]);

  return (
    <div className={`${STACK} items-baseline text-[min(21vw,30svh)] leading-[1.2] whitespace-nowrap select-none lg:text-[min(17vw,30svh,16rem)]`} aria-hidden='true'>
      {ROOMS.map(({ name }, i) => (
        <span
          key={name}
          ref={(el) => {
            words.current[i] = el;
          }}
          data-type={i === LAST ? 'serif' : 'sans'}
          className={
            i === LAST ? 'font-serif text-[1.08em] leading-[1.12] tracking-[-0.03em] text-[#5E6E4F] italic' : '-ml-[0.05em] font-medium tracking-[-0.06em] text-[#1C1A17]'
          }
        >
          {Array.from(name, (letter, at) => (
            <span key={at} className='inline-block [clip-path:inset(0_-0.2em)]'>
              <span className={`inline-block ${i === active ? '' : 'opacity-0'}`}>{letter}</span>
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

function Items({ items, from, on, className = '' }: { items: string[]; from: number; on: boolean; className?: string }) {
  return (
    <ul className={`mt-5 grid gap-x-10 gap-y-2.5 text-[18px] leading-snug tracking-[-0.015em] text-[#1C1A17] lg:text-[20px] ${className}`}>
      {items.map((item, i) => (
        <li key={item} className='overflow-hidden pb-0.5'>
          <span
            className={`block ${on ? `motion-safe:transition-transform motion-safe:duration-900 ${EASE}` : 'motion-safe:translate-y-[115%]'}`}
            style={{ transitionDelay: on ? `${250 + (from + i) * 55}ms` : undefined }}
          >
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function RoomChecklist() {
  const [active, setActive] = useState(ROOMS_START);
  const [playing, setPlaying] = useState(true);
  const isMobile = useIsMobile();
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(stage, { amount: 0.5 });
  const counting = playing && active !== LAST;

  const pick = (room: number) => {
    setPlaying(false);
    setActive(room);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEP_BY_KEY[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = (active + step + ROOMS.length) % ROOMS.length;
    pick(next);
    tabs.current[next]?.focus();
  };

  return (
    <section aria-labelledby='rooms-title' className='mx-auto max-w-7xl scroll-mt-28 px-6 py-28 lg:px-10'>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-6'>
        <div>
          <m.p variants={FADE_UP} className={`text-[13px] ${EYEBROW}`}>
            {ROOMS_HEADING.eyebrow}
          </m.p>
          <m.h2 id='rooms-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {ROOMS_HEADING.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{ROOMS_HEADING.accent}</em>
          </m.h2>
        </div>
        <m.a variants={FADE_UP} href='#pricing' className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17] pb-0.5 text-[15px] text-[#1C1A17]'>
          See pricing
          <ArrowIcon />
        </m.a>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-10 lg:mt-12'>
        <div ref={stage} className='group/rooms'>
          <div className='lg:flex lg:items-end lg:justify-between'>
            <RoomWord active={active} />

            <div role='tablist' aria-label='Rooms' aria-orientation={isMobile ? 'horizontal' : 'vertical'} onKeyDown={onKeyDown} className='mt-2 flex justify-between lg:mt-0 lg:mb-8 lg:w-40 lg:flex-col'>
              {ROOMS.map(({ name }, i) => {
                const on = i === active;
                return (
                  <button
                    key={name}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    id={`room-tab-${i}`}
                    role='tab'
                    type='button'
                    aria-selected={on}
                    aria-controls={`room-panel-${i}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(i)}
                    className={`relative cursor-pointer rounded-sm py-3 text-left text-[14px] transition-colors duration-500 outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] sm:text-[16px] lg:py-1.5 ${
                      on ? 'font-medium text-[#1C1A17]' : 'text-[#6B655B] hover:text-[#1C1A17]'
                    }`}
                  >
                    {name}
                    <span className={`absolute inset-x-0 bottom-1.5 h-px overflow-hidden bg-[#1C1A17]/15 lg:top-1/2 lg:right-full lg:bottom-auto lg:left-auto lg:mr-4 lg:w-10 ${on ? '' : 'hidden'}`} aria-hidden='true'>
                      {on && (
                        <span
                          key={String(counting)}
                          className={`absolute inset-0 origin-left bg-[#1C1A17] motion-reduce:scale-x-100 group-focus-within/rooms:[animation-play-state:paused] ${
                            !counting ? '' : inView ? 'motion-safe:animate-progress' : 'scale-x-0'
                          }`}
                          style={{ animationDuration: `${ROOM_AUTOPLAY_MS}ms` }}
                          onAnimationEnd={counting ? () => setActive(active + 1) : undefined}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`${STACK} mt-6 border-t border-[#1C1A17]/15 pt-8 lg:mt-2`}>
            {ROOMS.map(({ name, edit, order }, i) => {
              const on = i === active;
              return (
                <div
                  key={name}
                  id={`room-panel-${i}`}
                  role='tabpanel'
                  aria-labelledby={`room-tab-${i}`}
                  aria-hidden={!on}
                  inert={!on}
                  className={`grid content-start gap-8 lg:grid-cols-12 lg:gap-10 ${on ? '' : 'invisible'}`}
                >
                  <div className='lg:col-span-5'>
                    <h3 className={`text-[12px] ${EYEBROW}`}>{ROOM_PHASES.edit}</h3>
                    <Items items={edit} from={0} on={on} />
                  </div>
                  <div className='lg:col-span-7'>
                    <h3 className={`text-[12px] ${EYEBROW}`}>{ROOM_PHASES.order}</h3>
                    <Items items={order} from={edit.length} on={on} className='sm:grid-cols-2' />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className='mt-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 border-t border-[#1C1A17]/15 pt-6'>
          <p className='max-w-2xl text-[17px] leading-relaxed text-pretty text-[#2E2B26]'>
            <span className='font-medium text-[#1C1A17]'>{ROOMS_HEADING.more.lead}</span> {ROOMS_HEADING.more.text}{' '}
            <Link to={ROOMS_HEADING.more.link.to} className='text-[#1C1A17] underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current'>
              {ROOMS_HEADING.more.link.label}
            </Link>
          </p>
          <p className='text-[14px] text-[#4A463F]'>{ROOMS_HEADING.note}</p>
        </div>
      </m.div>
    </section>
  );
}
