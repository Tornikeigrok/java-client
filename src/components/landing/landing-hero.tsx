import { Link } from 'react-router';
import {
  HERO_EYEBROW,
  HERO_IMAGES,
  HERO_NEXT_SLOT,
  HERO_RATING,
  HERO_REVIEW_COUNT,
  HERO_STAGGER_MS,
  HERO_SUBTEXT,
  HERO_TRUST_POINTS,
} from './constants/landing-hero-constants';

const enter = (step: number) => ({ animationDelay: `${step * HERO_STAGGER_MS}ms` });

function ExploreButtons() {
    return (
        <div className='mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 motion-safe:animate-item-in' style={enter(3)}>
          <Link
            to='/book'
            className='group inline-flex h-14 items-center gap-3 rounded-full bg-[#1C1A17] pr-2 pl-7 text-[16px] font-medium text-[#FBFAF7] transition-colors hover:bg-[#2E2B26]'
          >
            Book a visit
            <span className='grid size-10 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
              <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M5 12h14M13 6l6 6-6 6' />
              </svg>
            </span>
          </Link>
          <a
            href='#services'
            className='text-[16px] font-medium text-[#1C1A17] underline decoration-[#1C1A17]/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-[#1C1A17]'
          >
            Explore services
          </a>
        </div>
    )
}

function HeroMainBigImg() {
    return (
        <div className='relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[28px] bg-[#EDE8DE]'>
          <img
            {...HERO_IMAGES.main}
            fetchPriority='high'
            decoding='async'
            className='size-full object-cover'
          />

          {/* Next-slot chip */}
          <div className='absolute top-[22%] right-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-[#FDFCFA]/85 py-2.5 pr-4 pl-3 shadow-[0_12px_30px_-12px_rgba(28,26,23,0.35)] backdrop-blur-md sm:right-6'>
            <span className='relative flex size-2'>
              <span className='absolute inline-flex size-full rounded-full bg-[#7C9466] opacity-60 motion-safe:animate-ping' />
              <span className='relative inline-flex size-2 rounded-full bg-[#5E6E4F]' />
            </span>
            <span className='flex flex-col'>
              <span className='text-[11px] tracking-wide text-[#7A7368] uppercase'>Next opening</span>
              <span className='text-[14px] font-medium text-[#1C1A17]'>{HERO_NEXT_SLOT}</span>
            </span>
          </div>
        </div>
    )
}

function HeroSmallDetailImg() {
    return (
        <div className='absolute -bottom-8 -left-4 w-[46%] overflow-hidden rounded-2xl border-[6px] border-[#FBFAF7] bg-[#EDE8DE] shadow-[0_24px_50px_-20px_rgba(28,26,23,0.4)] sm:-left-8 lg:-left-6'>
          <img {...HERO_IMAGES.detail} loading='lazy' decoding='async' className='aspect-[4/3] w-full object-cover' />
        </div>
    )
}

export const LandingHero = () => {
  return (
    <section className='relative mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pt-20 lg:pb-28'>
      {/* Copy */}
      <div className='flex flex-col lg:col-span-6'>
        <p className='text-[13px] font-semibold tracking-[0.18em] text-[#3E4A34] uppercase motion-safe:animate-item-in' style={enter(0)}>
          {HERO_EYEBROW}
        </p>

        <h1
          className="mt-6 font-['Instrument_Serif'] text-[56px] leading-[0.95] tracking-[-0.02em] text-[#1C1A17] sm:text-[76px] lg:text-[96px] motion-safe:animate-item-in"
          style={enter(1)}
        >
          Come home
          <br />
          <em className='text-[#5E6E4F]'>to calm</em>
          <span className='text-[#1C1A17]'>.</span>
        </h1>

        <p className='mt-7 max-w-md text-[17px] leading-relaxed text-[#4A463F] lg:text-[19px] motion-safe:animate-item-in' style={enter(2)}>
          {HERO_SUBTEXT}
        </p>

        {/* Explore buttons */}
        <ExploreButtons />

        <ul className='mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-[#E6E1D8] pt-6 motion-safe:animate-item-in' style={enter(4)}>
          {HERO_TRUST_POINTS.map((point) => (
            <li key={point} className='flex items-center gap-2 text-[14px] text-[#4A463F]'>
              <svg viewBox='0 0 24 24' className='size-4 text-[#5E6E4F]' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M20 6 9 17l-5-5' />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>

      {/* Imagery */}
      <div className='relative mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none lg:pl-10 motion-safe:animate-item-in' style={enter(2)}>
        {/* Sage block offset behind the arch */}
        <div className='absolute top-[18%] -right-3 bottom-[-6%] left-[30%] rounded-[28px] bg-[#DDE3D3] sm:-right-6' aria-hidden='true' />

        {/* Arched main photo */}
        <HeroMainBigImg />

        {/* Inset detail photo */}
        <HeroSmallDetailImg />
      </div>
    </section>
  );
};
