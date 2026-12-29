import { useRef, useState } from 'react';
import { LazyMotion, MotionConfig, m, useInView } from 'motion/react';
import { Link } from 'react-router';
import {
  FAQS,
  FAQ_HEADING,
  FAQ_PROMISES,
  FADE_IN,
  FADE_UP,
  IN_VIEW,
  LINE_DRAW,
  PRICING_EXTRAS,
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
} from './constants/landing-body-constants';
import { HERO_CTA } from './constants/landing-hero-constants';
import { BeforeAfter } from './before-after';
import { HowItWorks } from './how-it-works';
import { ThingsYouSay } from './things-you-say';

const loadMotionFeatures = () => import('./utils/motion-features').then((mod) => mod.default);

const SERIF = "font-serif";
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

// Tiny floor plan: the rooms a service covers light up one after another when its column is active.
function ScopePlan({ cells, active }: { cells: number[]; active: boolean }) {
  return (
    <div className='grid grid-cols-4 gap-[3px]' aria-hidden='true'>
      {Array.from({ length: SCOPE_PLAN_CELLS }, (_, c) => {
        const order = cells.indexOf(c);
        const filled = order !== -1;
        return (
          <span
            key={c}
            className={`h-3.5 w-5 rounded-[3px] transition-colors duration-500 ${
              !filled ? 'border border-[#1C1A17]/15' : active ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/20 max-lg:bg-[#5E6E4F]'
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

      <m.div id='pricing' {...IN_VIEW} variants={STAGGER} className='relative mt-6 scroll-mt-28' onPointerLeave={() => setActive(featured)}>
        <m.div
          variants={FADE_IN}
          className='pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 rounded-[24px] bg-[#E6E7D7] motion-safe:transition-[translate] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] lg:block'
          style={{ translate: `${active * 100}% 0` }}
          aria-hidden='true'
        />

        <ul className='relative grid divide-y divide-[#1C1A17]/12 lg:grid-cols-3 lg:divide-y-0'>
          {SERVICES.map((service, i) => {
            const isActive = i === active;
            return (
              <m.li
                key={service.name}
                variants={FADE_UP}
                data-active={isActive}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`relative flex flex-col py-10 lg:px-8 ${SERVICES[i + 1]?.featured ? 'max-lg:border-b-0' : ''} ${service.featured ? 'max-lg:-mx-6 max-lg:rounded-[24px] max-lg:bg-[#E6E7D7] max-lg:px-6' : ''}`}
              >
                {i > 0 && (
                  <span
                    data-divider
                    className={`absolute inset-y-0 left-0 hidden w-px bg-[#1C1A17]/12 transition-opacity duration-300 lg:block ${isActive || i - 1 === active ? 'opacity-0' : ''}`}
                    aria-hidden='true'
                  />
                )}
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

                <div className='mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#1C1A17]/12 pt-5 text-[15px]'>
                  <span className='text-[22px] font-medium tracking-[-0.02em] text-[#1C1A17]'>{service.price}</span>
                  <Link to='/signin' aria-label={`Get a quote for ${service.name}`} className='group ml-auto inline-flex items-center gap-1.5 text-[#1C1A17]'>
                    Get a quote
                    <ArrowIcon />
                  </Link>
                </div>
              </m.li>
            );
          })}
        </ul>
      </m.div>

      <ul className='mt-6 flex flex-wrap gap-x-12 gap-y-3 border-t border-[#1C1A17]/12 pt-6 text-[15px] text-[#4A463F] lg:px-8'>
        {PRICING_EXTRAS.map((extra) => (
          <li key={extra.label}>
            <span className='font-medium text-[#1C1A17]'>{extra.label}</span> {extra.text}
          </li>
        ))}
      </ul>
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
                    on ? 'font-medium text-[#5E6E4F]' : '-translate-x-6 text-[#1C1A17]/25 group-hover:text-[#1C1A17]/55'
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
                  className={`ml-6 hidden h-0.5 flex-1 origin-left bg-[#5E6E4F] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block ${on ? 'scale-x-100' : 'scale-x-0'}`}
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
              className='border-t-2 border-[#5E6E4F] bg-[#E9EDE2] px-6 py-8 lg:border-t-0 lg:border-l-2 lg:py-10 lg:pr-6 lg:pl-10'
            >
              <div className='grid gap-10 sm:grid-cols-2 sm:gap-8'>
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
        <ThingsYouSay />
        <div className='relative z-10'>
          <Reviews />
        </div>
        <Faq />
      </MotionConfig>
    </LazyMotion>
  );
};
