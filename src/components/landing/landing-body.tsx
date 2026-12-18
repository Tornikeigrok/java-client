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
} from 'motion/react';
import { Link } from 'react-router';
import {
  BEFORE_AFTER,
  BEFORE_AFTER_HINT,
  BEFORE_AFTER_START,
  CLOSING_CTA,
  FAQS,
  FAQ_HEADING,
  FADE_UP,
  FEATURED_REVIEW,
  IMAGE_SETTLE,
  IN_VIEW,
  LINE_DRAW,
  PRICE_SWAP,
  PRICING_HEADING,
  PRICING_PLANS,
  PROOF_STATS,
  RECURRING_DISCOUNT_LABEL,
  REVIEWS,
  REVIEWS_HEADING,
  ROOMS,
  ROOMS_HEADING,
  SERVICES,
  STAGGER,
  SERVICES_HEADING,
  STEPS,
  STEPS_HEADING,
  WINDOW_LIGHT_BACKGROUND,
  type Photo,
} from './constants/landing-body-constants';
import { HERO_NEXT_SLOT } from './constants/landing-hero-constants';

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

function SectionHeading({ eyebrow, title, accent, light = false }: { eyebrow: string; title: string; accent: string; light?: boolean }) {
  return (
    <m.div {...IN_VIEW} variants={STAGGER}>
      <m.p variants={FADE_UP} className={`text-[13px] font-semibold tracking-[0.18em] uppercase ${light ? 'text-[#C9D3BC]' : 'text-[#3E4A34]'}`}>{eyebrow}</m.p>
      <m.h2 variants={FADE_UP} className={`${SERIF} mt-4 text-[44px] leading-[1] tracking-[-0.02em] sm:text-[56px] lg:text-[64px] ${light ? 'text-[#FBFAF7]' : 'text-[#1C1A17]'}`}>
        {title} <em className={light ? 'text-[#C9D3BC]' : 'text-[#5E6E4F]'}>{accent}</em>
      </m.h2>
    </m.div>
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

// Decorative sunlight through a window pane, drifting slowly. Parent section needs `relative isolate overflow-hidden`.
function WindowLight({ className }: { className: string }) {
  return (
    <div aria-hidden='true' className={`pointer-events-none absolute -z-10 ${className}`}>
      <div
        className='size-full blur-[14px] will-change-transform motion-safe:animate-window-drift'
        style={{ background: WINDOW_LIGHT_BACKGROUND }}
      />
    </div>
  );
}

function ProofStrip() {
  return (
    <section aria-label='At a glance' className={`${SECTION} pb-24 lg:pb-32`}>
      <m.dl {...IN_VIEW} variants={STAGGER} className='grid grid-cols-2 gap-y-10 border-y border-[#E6E1D8] py-10 lg:grid-cols-4 lg:divide-x lg:divide-[#E6E1D8]'>
        {PROOF_STATS.map((stat) => (
          <m.div key={stat.label} variants={FADE_UP} className='flex flex-col items-center gap-1 text-center'>
            <dt className='order-2 text-[14px] text-[#7A7368]'>{stat.label}</dt>
            <dd className={`${SERIF} order-1 text-[48px] leading-none text-[#1C1A17] lg:text-[56px]`}>{stat.value}</dd>
          </m.div>
        ))}
      </m.dl>
    </section>
  );
}

function Services() {
  return (
    <section id='services' className={`${SECTION} pb-28 lg:pb-36`}>
      <div className='flex flex-wrap items-end justify-between gap-6'>
        <SectionHeading {...SERVICES_HEADING} />
        <m.p {...IN_VIEW} variants={FADE_UP} className='max-w-sm text-[17px] leading-relaxed text-[#4A463F]'>One trusted crew for everything that keeps a home feeling calm.</m.p>
      </div>

      <m.ul {...IN_VIEW} variants={STAGGER} className='mt-14 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10'>
        {SERVICES.map((service, i) => (
          <m.li key={service.name} variants={FADE_UP} className={`group ${i === 1 ? 'md:mt-16' : ''}`}>
            <div className='overflow-hidden rounded-t-full rounded-b-[24px]'>
              <m.div variants={IMAGE_SETTLE}>
                <PhotoImg photo={service.photo} className='aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-[1.03]' />
              </m.div>
            </div>
            <div className='mt-6 flex items-baseline justify-between gap-4'>
              <h3 className={`${SERIF} text-[34px] leading-none text-[#1C1A17]`}>{service.name}</h3>
              <span className='shrink-0 text-[14px] text-[#5E6E4F]'>{service.price}</span>
            </div>
            <p className='mt-3 text-[16px] leading-relaxed text-[#4A463F]'>{service.pitch}</p>
          </m.li>
        ))}
      </m.ul>
    </section>
  );
}

function BeforeAfter() {
  // Motion value, not state: dragging updates the DOM directly without re-rendering React.
  const position = useMotionValue(BEFORE_AFTER_START);
  const clipPath = useTransform(position, (p) => `inset(0 ${100 - p}% 0 0)`);
  const handleLeft = useTransform(position, (p) => `${p}%`);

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
    <section className='relative isolate overflow-hidden bg-[#DDE3D3] py-24 lg:py-32'>
      <WindowLight className='top-[-25%] left-[-12%] h-[150%] w-[55%] [transform:skew(-22deg,8deg)]' />
      <div className={`${SECTION} grid items-center gap-12 lg:grid-cols-12`}>
        <div className='lg:col-span-4'>
          <SectionHeading eyebrow={BEFORE_AFTER.eyebrow} title={BEFORE_AFTER.title} accent={BEFORE_AFTER.accent} />
          <m.p {...IN_VIEW} variants={FADE_UP} className='mt-6 max-w-sm text-[17px] leading-relaxed text-[#3E4A34]'>{BEFORE_AFTER.body}</m.p>
        </div>

        <m.div
          ref={frameRef}
          {...IN_VIEW}
          variants={FADE_UP}
          className='relative overflow-hidden rounded-[28px] shadow-[0_30px_60px_-30px_rgba(28,26,23,0.45)] lg:col-span-8'
        >
          <PhotoImg photo={BEFORE_AFTER.after} className='aspect-[16/10] w-full' />
          <m.div className='absolute inset-0' style={{ clipPath }}>
            <PhotoImg photo={BEFORE_AFTER.before} className='size-full' />
          </m.div>

          <span className='pointer-events-none absolute top-4 left-4 rounded-full bg-[#1C1A17]/70 px-3 py-1 text-[12px] tracking-wide text-[#FBFAF7] uppercase backdrop-blur'>Before</span>
          <span className='pointer-events-none absolute top-4 right-4 rounded-full bg-[#FBFAF7]/85 px-3 py-1 text-[12px] tracking-wide text-[#1C1A17] uppercase backdrop-blur'>After</span>

          {/* Divider + handle */}
          <m.div className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#FBFAF7]' style={{ left: handleLeft }}>
            <span className='absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17] shadow-lg'>
              <svg viewBox='0 0 24 24' className='size-5' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='m9 6-6 6 6 6M15 6l6 6-6 6' />
              </svg>
            </span>
          </m.div>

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
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id='how-it-works' className={`${SECTION} py-28 lg:py-36`}>
      <SectionHeading {...STEPS_HEADING} />
      <m.ol {...IN_VIEW} variants={STAGGER} className='mt-16 grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-14'>
        {STEPS.map((step, i) => (
          <m.li key={step.title} variants={FADE_UP} className='relative pt-8'>
            <m.span variants={LINE_DRAW} className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17]/15' aria-hidden='true' />
            <span className={`${SERIF} text-[72px] leading-none text-[#5E6E4F] italic`}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className='mt-6 text-[20px] font-medium text-[#1C1A17]'>{step.title}</h3>
            <p className='mt-3 text-[16px] leading-relaxed text-[#4A463F]'>{step.body}</p>
          </m.li>
        ))}
      </m.ol>
    </section>
  );
}

function RoomChecklist() {
  const [active, setActive] = useState(0);
  const room = ROOMS[active];

  return (
    <section className='bg-[#F3F0E9] py-24 lg:py-32 lg:min-h-[500px] lg:max-h-[530px]'>
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12`}>
        <div className='lg:col-span-5'>
          <SectionHeading {...ROOMS_HEADING} />
          <div role='tablist' aria-label='Rooms' className='mt-10 flex flex-wrap gap-2'>
            {ROOMS.map((r, i) => (
              <button
                key={r.name}
                id={`room-tab-${i}`}
                role='tab'
                type='button'
                aria-selected={i === active}
                aria-controls='room-panel'
                onClick={() => setActive(i)}
                className={`h-11 rounded-full border px-5 text-[15px] transition-colors ${
                  i === active
                    ? 'border-[#1C1A17] bg-[#1C1A17] text-[#FBFAF7]'
                    : 'border-[#1C1A17]/15 text-[#4A463F] hover:border-[#1C1A17]/40 hover:text-[#1C1A17]'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>

        <m.div
          {...IN_VIEW}
          variants={FADE_UP}
          id='room-panel'
          role='tabpanel'
          aria-labelledby={`room-tab-${active}`}
          className='rounded-[28px] bg-[#FBFAF7] p-8 shadow-[0_20px_50px_-30px_rgba(28,26,23,0.3)] sm:p-10 lg:col-span-7'
        >
          <p className={`${SERIF} text-[32px] leading-none text-[#1C1A17]`}>
            {room.name} <em className='text-[#5E6E4F]'>checklist</em>
          </p>
          <ul key={room.name} className='mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2'>
            {room.items.map((item, i) => (
              <li
                key={item}
                className='flex items-start gap-3 border-b border-[#E6E1D8] pb-4 text-[15px] text-[#4A463F] motion-safe:animate-item-in'
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <span className='mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#DDE3D3] text-[#3E4A34]'>
                  <CheckIcon className='size-3' />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </m.div>
      </div>
    </section>
  );
}

function Pricing() {
  const [recurring, setRecurring] = useState(true);

  return (
    <section id='pricing' className={`${SECTION} py-28 lg:py-36`}>
      <div className='flex flex-wrap items-end justify-between gap-8'>
        <SectionHeading {...PRICING_HEADING} />

        <div role='radiogroup' aria-label='Billing' className='inline-flex rounded-full border border-[#E6E1D8] bg-[#F3F0E9] p-1'>
          {[
            { label: 'Recurring', value: true },
            { label: 'One-time', value: false },
          ].map((opt) => (
            <button
              key={opt.label}
              type='button'
              role='radio'
              aria-checked={recurring === opt.value}
              onClick={() => setRecurring(opt.value)}
              className={`flex h-10 items-center gap-2 rounded-full px-5 text-[14px] transition-colors ${
                recurring === opt.value ? 'bg-[#FBFAF7] text-[#1C1A17] shadow-sm' : 'text-[#7A7368] hover:text-[#1C1A17]'
              }`}
            >
              {opt.label}
              {opt.value && <span className='rounded-full bg-[#DDE3D3] px-2 py-0.5 text-[11px] font-medium text-[#3E4A34]'>{RECURRING_DISCOUNT_LABEL}</span>}
            </button>
          ))}
        </div>
      </div>

      <m.ul {...IN_VIEW} variants={STAGGER} className='mt-14 grid items-stretch gap-6 lg:grid-cols-3'>
        {PRICING_PLANS.map((plan) => {
          const price = recurring && plan.recurring ? plan.recurring : plan.oneTime;
          const dark = plan.featured;
          return (
            <m.li
              key={plan.name}
              variants={FADE_UP}
              className={`relative flex flex-col rounded-[28px] p-8 sm:p-10 ${
                dark ? 'bg-[#3E4A34] text-[#FBFAF7] lg:-my-4 lg:py-14' : 'border border-[#E6E1D8] bg-[#FDFCFA] text-[#1C1A17]'
              }`}
            >
              {dark && (
                <span className='absolute top-6 right-6 rounded-full bg-[#DDE3D3] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#3E4A34] uppercase'>
                  Most booked
                </span>
              )}
              <h3 className={`${SERIF} text-[36px] leading-none`}>{plan.name}</h3>
              <p className={`mt-3 text-[15px] leading-relaxed ${dark ? 'text-[#DDE3D3]' : 'text-[#4A463F]'}`}>{plan.blurb}</p>

              <p className='mt-8 flex items-baseline gap-2'>
                <AnimatePresence mode='wait' initial={false}>
                  <m.span key={price} {...PRICE_SWAP} className={`${SERIF} inline-block text-[56px] leading-none`}>
                    {price}
                  </m.span>
                </AnimatePresence>
                <span className={`text-[14px] ${dark ? 'text-[#C9D3BC]' : 'text-[#7A7368]'}`}>
                  {recurring && plan.recurring ? '/ visit' : 'one visit'}
                </span>
              </p>

              <ul className={`mt-8 flex flex-col gap-3 border-t pt-8 ${dark ? 'border-white/15' : 'border-[#E6E1D8]'}`}>
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-3 text-[15px] ${dark ? 'text-[#EDE9E1]' : 'text-[#4A463F]'}`}>
                    <CheckIcon className={`size-4 ${dark ? 'text-[#C9D3BC]' : 'text-[#5E6E4F]'}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to='/book'
                className={`mt-10 inline-flex h-12 items-center justify-center rounded-full text-[15px] font-medium transition-colors lg:mt-auto ${
                  dark ? 'bg-[#FBFAF7] text-[#1C1A17] hover:bg-[#EDE9E1]' : 'bg-[#1C1A17] text-[#FBFAF7] hover:bg-[#2E2B26]'
                }`}
              >
                Book {plan.name}
              </Link>
            </m.li>
          );
        })}
      </m.ul>
    </section>
  );
}

function Reviews() {
  return (
    <section id='reviews' className='relative isolate scroll-mt-28 overflow-hidden bg-[#DDE3D3] py-24 lg:py-32'>
      <WindowLight className='top-[-30%] right-[-10%] h-[140%] w-[50%] [transform:skew(20deg,-6deg)]' />
      <div className={SECTION}>
        <SectionHeading {...REVIEWS_HEADING} />

        <m.figure {...IN_VIEW} variants={FADE_UP} className='mt-14 grid gap-10 border-b border-[#1C1A17]/10 pb-16 lg:grid-cols-12'>
          <span className={`${SERIF} text-[120px] leading-[0.6] text-[#5E6E4F] lg:col-span-1`} aria-hidden='true'>“</span>
          <div className='lg:col-span-11'>
            <blockquote className={`${SERIF} text-[34px] leading-[1.15] text-[#1C1A17] sm:text-[44px]`}>{FEATURED_REVIEW.quote}</blockquote>
            <figcaption className='mt-8 text-[15px] text-[#3E4A34]'>
              <span className='font-medium text-[#1C1A17]'>{FEATURED_REVIEW.name}</span> · {FEATURED_REVIEW.detail}
            </figcaption>
          </div>
        </m.figure>

        <m.ul {...IN_VIEW} variants={STAGGER} className='mt-12 grid gap-6 md:grid-cols-3'>
          {REVIEWS.map((review, i) => (
            <m.li key={i} variants={FADE_UP} className='flex flex-col rounded-[24px] bg-[#FBFAF7] p-8'>
              <div className='flex gap-0.5 text-[#5E6E4F]' aria-label='5 out of 5 stars'>
                {Array.from({ length: 5 }, (_, s) => (
                  <svg key={s} viewBox='0 0 24 24' className='size-4' fill='currentColor' aria-hidden='true'>
                    <path d='m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z' />
                  </svg>
                ))}
              </div>
              <blockquote className='mt-5 flex-1 text-[16px] leading-relaxed text-[#1C1A17]'>{review.quote}</blockquote>
              <p className='mt-6 text-[14px] text-[#7A7368]'>
                <span className='font-medium text-[#1C1A17]'>{review.name}</span> · {review.detail}
              </p>
            </m.li>
          ))}
        </m.ul>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className={`${SECTION} grid gap-12 py-28 lg:grid-cols-12 lg:py-36 lg:min-h-[700px] lg:max-h-[720px]`}>
      <div className='lg:col-span-4'>
        <SectionHeading {...FAQ_HEADING} />
      </div>
      <m.div {...IN_VIEW} variants={STAGGER} className='lg:col-span-8'>
        {FAQS.map((faq) => (
          <m.details key={faq.q} variants={FADE_UP} name='faq' className='group border-b border-[#E6E1D8] py-6 first:border-t'>
            <summary className='flex cursor-pointer list-none items-center justify-between gap-6 text-[18px] font-medium text-[#1C1A17] [&::-webkit-details-marker]:hidden'>
              {faq.q}
              <span className='grid size-9 shrink-0 place-items-center rounded-full border border-[#E6E1D8] text-[#4A463F] transition-transform duration-300 group-open:rotate-45'>
                <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
                  <path d='M12 5v14M5 12h14' />
                </svg>
              </span>
            </summary>
            <p className='mt-4 max-w-2xl text-[16px] leading-relaxed text-[#4A463F]'>{faq.a}</p>
          </m.details>
        ))}
      </m.div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className='px-4 pb-4 lg:px-6 lg:pb-6'>
      <div className='relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#1C1A17] px-6 py-24 text-center lg:py-32'>
        {/* Soft sage arch glow */}
        <div className='absolute -bottom-1/2 left-1/2 aspect-square w-[70%] -translate-x-1/2 rounded-t-full bg-[#3E4A34]/40 blur-3xl' aria-hidden='true' />

        <m.div {...IN_VIEW} variants={STAGGER} className='relative'>
          <m.h2 variants={FADE_UP} className={`${SERIF} text-[56px] leading-[0.95] tracking-[-0.02em] text-[#FBFAF7] sm:text-[80px] lg:text-[104px]`}>
            {CLOSING_CTA.title}
            <br />
            <em className='text-[#C9D3BC]'>{CLOSING_CTA.accent}</em>.
          </m.h2>
          <m.p variants={FADE_UP} className='mx-auto mt-8 max-w-md text-[17px] leading-relaxed text-[#C9C3B8]'>{CLOSING_CTA.body}</m.p>

          <m.div variants={FADE_UP} className='mt-10 flex flex-col items-center justify-center gap-5 sm:flex-row'>
            <Link
              to='/book'
              className='group inline-flex h-14 items-center gap-3 rounded-full bg-[#FBFAF7] pr-2 pl-7 text-[16px] font-medium text-[#1C1A17] transition-colors hover:bg-[#EDE9E1]'
            >
              Book a visit
              <span className='grid size-10 place-items-center rounded-full bg-[#1C1A17] text-[#FBFAF7]'>
                <ArrowIcon />
              </span>
            </Link>
            <span className='flex items-center gap-2 text-[14px] text-[#C9C3B8]'>
              <span className='size-2 rounded-full bg-[#7C9466]' />
              Next opening {HERO_NEXT_SLOT}
            </span>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}

export const LandingBody = () => {
  return (
    // LazyMotion + m: animation features load in a separate chunk after first paint.
    // reducedMotion='user': OS "reduce motion" keeps fades but drops movement.
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion='user'>
        <ProofStrip />
        <Services />
        <BeforeAfter />
        <HowItWorks />
        <RoomChecklist />
        <Pricing />
        <Reviews />
        <Faq />
        <ClosingCta />
      </MotionConfig>
    </LazyMotion>
  );
};
