import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { m, useInView } from 'motion/react';
import { Link } from 'react-router';
import { slotOf, type Slot } from '@/ui/glide-highlight';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import {
  WORKPLACES,
  WORKPLACES_AND_MORE,
  WORKPLACES_CONTACT,
  WORKPLACES_CTA,
  WORKPLACES_DIRECTORY_LABEL,
  WORKPLACES_HEADING,
  WORKPLACES_MORE,
  WORKPLACES_NOTE,
} from './constants/landing-workplaces-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { ArrowIcon } from './utils/icons';
import { WorkplaceIcon } from './utils/workplace-icons';

const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
const GLIDE = 'motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.4,0,0.1,1)]';
const LAST = WORKPLACES.length - 1;
const SPACE_START_MS = 180;
const SPACE_DELAY_MS = 70;
const TARGET_BY_KEY: Record<string, (from: number) => number> = {
  ArrowRight: (from) => (from === LAST ? 0 : from + 1),
  ArrowLeft: (from) => (from === 0 ? LAST : from - 1),
  Home: () => 0,
  End: () => LAST,
};

function TextLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>
      {label}
      <ArrowIcon />
    </Link>
  );
}

function TabEdge() {
  return (
    <svg viewBox='0 0 40 56' preserveAspectRatio='none' className='size-full overflow-visible'>
      <path d='M3 0C25 0 21 56 43 56H3Z' fill='#FBFAF7' />
      <path d='M0 0C22 0 18 56 40 56H0Z' fill='currentColor' />
    </svg>
  );
}

function RestingTab({ index, on }: { index: number; on: boolean }) {
  return (
    <span
      aria-hidden='true'
      style={{ zIndex: WORKPLACES.length - index }}
      className={`absolute inset-0 translate-y-2 text-[#ECE5D9] motion-safe:transition-[color,translate] ${EASE} ${on ? '' : 'group-hover:translate-y-1 group-hover:text-[#E5DCCD]'}`}
    >
      {index > 0 && (
        <span className='absolute inset-y-0 right-full -mr-px w-10 -scale-x-100'>
          <TabEdge />
        </span>
      )}
      <span className='absolute inset-y-0 left-full -ml-px w-10'>
        <TabEdge />
      </span>
      <span className={`absolute inset-0 bg-current ${index === 0 ? 'rounded-tl-[24px]' : ''}`} />
    </span>
  );
}

function GlidingTab({ left, width }: Slot) {
  return (
    <span aria-hidden='true' className='pointer-events-none absolute inset-y-0 left-0 z-10 text-[#E0E4D1]'>
      <span className={`absolute inset-y-0 right-full -mr-px w-10 ${GLIDE}`} style={{ transform: `translateX(${left}px) scaleX(-1)` }}>
        <TabEdge />
      </span>
      <span className={`absolute inset-y-0 left-0 -ml-px w-10 ${GLIDE}`} style={{ transform: `translateX(${left + width}px)` }}>
        <TabEdge />
      </span>
      <span className={`absolute inset-y-0 left-0 origin-left bg-current ${GLIDE}`} style={{ width: 1, transform: `translateX(${left}px) scaleX(${width})` }} />
    </span>
  );
}

function Spaces({ index, on, from }: { index: number; on: boolean; from: 'left' | 'right' }) {
  const { spaces, more } = WORKPLACES[index];
  const arrive = 'motion-safe:duration-800 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
  const away = `motion-safe:duration-200 motion-safe:ease-in opacity-0 ${from === 'left' ? 'motion-safe:-translate-x-6' : 'motion-safe:translate-x-6'}`;
  return (
    <>
      <ul className='grid lg:grid-cols-4'>
        {spaces.map(({ icon, name, covers }, i) => {
          const delay = SPACE_START_MS + i * SPACE_DELAY_MS;
          return (
            <li key={name} className={`py-5 not-first:border-t lg:px-8 lg:py-0 lg:not-first:border-t-0 ${on ? 'border-[#1C1A17]/12' : 'border-transparent'}`}>
              <div
                className={`flex items-center gap-5 motion-safe:transition-[opacity,translate] lg:flex-col lg:items-start lg:gap-7 ${on ? arrive : away}`}
                style={{ transitionDelay: on ? `${delay}ms` : undefined }}
              >
                <WorkplaceIcon name={icon} drawn={on} delay={delay} />
                <div>
                  <h4 className='text-[21px] leading-tight font-medium tracking-[-0.03em] text-[#1C1A17] lg:text-[26px]'>{name}</h4>
                  <p className='mt-1 text-[15px] leading-snug text-pretty text-[#4A463F] lg:mt-2 lg:text-[16px]'>{covers}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p
        className={`border-t pt-5 pb-2 text-[16px] leading-relaxed text-pretty text-[#4A463F] motion-safe:transition-[opacity,translate] lg:mt-10 lg:border-t-0 lg:px-8 lg:py-0 lg:text-[17px] ${on ? `border-[#1C1A17]/12 ${arrive}` : `border-transparent ${away}`}`}
        style={{ transitionDelay: on ? `${SPACE_START_MS + spaces.length * SPACE_DELAY_MS}ms` : undefined }}
      >
        <em className='mr-1 font-serif text-[1.3em] leading-none tracking-[-0.01em] text-[#4E5D41]'>{WORKPLACES_AND_MORE}</em> {more}
      </p>
    </>
  );
}

function Folder() {
  const [active, setActive] = useState(0);
  const folder = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const seen = useInView(folder, { once: true, amount: 0.4 });
  const [slot, setSlot] = useState<Slot | null>(null);

  useLayoutEffect(() => {
    const tab = tabs.current[active];
    if (!tab) return;
    let current = true;
    const place = () => {
      if (current) setSlot(slotOf(tab));
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => {
      current = false;
      window.removeEventListener('resize', place);
    };
  }, [active]);

  const pick = (i: number) => {
    setActive(i);
    tabs.current[i]?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const target = TARGET_BY_KEY[e.key];
    if (!target || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = target(active);
    pick(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <div ref={folder}>
      <div
        role='tablist'
        aria-label={WORKPLACES_DIRECTORY_LABEL}
        onKeyDown={onKeyDown}
        className='relative isolate flex gap-10 overflow-x-auto overflow-y-hidden rounded-tl-[24px] pr-10 [scrollbar-width:none] motion-safe:scroll-smooth lg:overflow-x-hidden lg:pr-20 [&::-webkit-scrollbar]:hidden'
      >
        {slot && <GlidingTab {...slot} />}
        {WORKPLACES.map(({ name }, i) => {
          const on = i === active;
          return (
            <button
              key={name}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`workplace-tab-${i}`}
              type='button'
              role='tab'
              aria-selected={on}
              aria-controls={`workplace-panel-${i}`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={`group relative h-14 shrink-0 cursor-pointer text-left text-[16px] tracking-[-0.015em] whitespace-nowrap outline-none lg:h-16 lg:flex-1 lg:text-[18px] ${i === 0 ? 'pr-2 pl-6 lg:pl-8' : 'px-2'}`}
            >
              <RestingTab index={i} on={on} />
              <span
                className={`relative z-20 inline-block origin-left rounded-sm font-medium motion-safe:transition-[color,translate,scale] ${EASE} group-active:scale-[0.97] group-focus-visible:ring-2 group-focus-visible:ring-[#5E6E4F] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-transparent ${on ? 'text-[#1C1A17]' : 'translate-y-1 text-[#5F594F] group-hover:translate-y-0.5 group-hover:text-[#1C1A17]'}`}
              >
                {name}
              </span>
            </button>
          );
        })}
      </div>

      <div className='relative z-10 -mt-px grid bg-linear-to-b from-[#E0E4D1] from-45% to-[#E0E4D1]/0 px-6 pt-4 pb-6 [--icon-height:5.5rem] lg:rounded-tr-[28px] lg:px-0 lg:pt-16 lg:pb-12 xl:[--icon-height:6.5rem]'>
        <span
          aria-hidden='true'
          className={`absolute right-0 left-8 top-[calc(4rem+var(--icon-height))] hidden h-px origin-left bg-linear-to-r from-[#4E5D41]/40 from-75% to-[#4E5D41]/0 motion-safe:transition-[scale] motion-safe:duration-1200 motion-safe:ease-[cubic-bezier(0.65,0,0.35,1)] lg:block ${seen ? '' : 'scale-x-0'}`}
        />
        {WORKPLACES.map(({ name }, i) => {
          const on = i === active;
          return (
            <div key={name} id={`workplace-panel-${i}`} role='tabpanel' aria-labelledby={`workplace-tab-${i}`} aria-hidden={!on} inert={!on} className={`relative col-start-1 row-start-1 ${on ? '' : 'invisible motion-safe:transition-[visibility] motion-safe:duration-200'}`}>
              <h3 className='sr-only'>{name}</h3>
              <Spaces index={i} on={on && seen} from={i < active ? 'left' : 'right'} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Workplaces() {
  const { eyebrow, title, accent, body } = WORKPLACES_HEADING;
  return (
    <section id='workplaces' aria-labelledby='workplaces-title' className='mx-auto max-w-7xl scroll-mt-28 px-4'>
      <m.div {...IN_VIEW} variants={STAGGER} className='grid gap-x-10 gap-y-7 px-2 lg:grid-cols-12 lg:items-end lg:px-6'>
        <div className='lg:col-span-7'>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {eyebrow}
          </m.p>
          <m.h2 id='workplaces-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[60px] lg:text-[72px]'>
            {title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{accent}</em>
          </m.h2>
        </div>
        <div className='lg:col-span-5'>
          <m.p variants={FADE_UP} className='max-w-md text-[17px] leading-relaxed text-pretty text-[#2E2B26] lg:text-[19px]'>
            {body}
          </m.p>
          <m.div variants={FADE_UP} className='mt-7 flex flex-wrap items-center gap-x-7 gap-y-5'>
            <ArrowPillLink to={WORKPLACES_CTA.to}>{WORKPLACES_CTA.label}</ArrowPillLink>
            <TextLink {...WORKPLACES_CONTACT} />
          </m.div>
        </div>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-12 lg:mt-16'>
        <Folder />
        <div className='mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-2 lg:px-6'>
          <p className='text-[15px] text-[#4A463F]'>{WORKPLACES_NOTE}</p>
          <TextLink {...WORKPLACES_MORE} />
        </div>
      </m.div>
    </section>
  );
}
