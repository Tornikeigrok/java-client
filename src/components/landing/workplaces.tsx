import { m } from 'motion/react';
import { Link } from 'react-router';
import { FADE_UP, IN_VIEW, STAGGER } from './constants/landing-body-constants';
import {
  WORKPLACES,
  WORKPLACES_CONTACT,
  WORKPLACES_CTA,
  WORKPLACES_DIRECTORY_LABEL,
  WORKPLACES_HEADING,
  WORKPLACES_MORE,
  WORKPLACES_NOTE,
} from './constants/landing-workplaces-constants';
import { ArrowPillLink } from './utils/arrow-pill-link';
import { ArrowIcon } from './utils/icons';

const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';

function DirectoryRow({ name, spaces, floor }: (typeof WORKPLACES)[number] & { floor: number }) {
  return (
    <m.li variants={FADE_UP} className='group relative grid grid-cols-[2.25rem_1fr] items-baseline gap-x-4 border-t border-[#1C1A17]/15 py-6 sm:grid-cols-[3.5rem_1fr] lg:py-7'>
      <span aria-hidden='true' className={`absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-[#1C1A17] motion-safe:transition-[scale] ${EASE} pointer-fine:group-hover:scale-x-100`} />
      <span aria-hidden='true' className='font-serif text-[26px] leading-none text-[#5E6E4F] tabular-nums sm:text-[32px]'>{floor}</span>
      <div className='min-w-0'>
        <h3 className='grid overflow-hidden pb-[0.08em] text-[30px] leading-[1.15] tracking-[-0.04em] text-[#1C1A17] sm:text-[40px] lg:text-[44px]'>
          <span className={`col-start-1 row-start-1 font-medium motion-safe:transition-[translate] ${EASE} pointer-fine:group-hover:-translate-y-[115%]`}>{name}</span>
          <em
            aria-hidden='true'
            className={`col-start-1 row-start-1 translate-y-[115%] font-serif text-[1.08em] leading-[1.065] tracking-[-0.01em] text-[#4E5D41] motion-safe:transition-[translate] ${EASE} pointer-fine:group-hover:translate-y-0`}
          >
            {name}
          </em>
        </h3>
        <p className='mt-1.5 text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{spaces}</p>
      </div>
    </m.li>
  );
}

export function Workplaces() {
  const { eyebrow, title, accent, body } = WORKPLACES_HEADING;
  return (
    <section id='workplaces' aria-labelledby='workplaces-title' className='scroll-mt-28 px-4'>
      <div className='mx-auto grid max-w-7xl gap-12 rounded-[28px] bg-[#E6E7D7] px-6 py-14 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-16 lg:py-20'>
        <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-col items-start lg:col-span-5'>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#4E5D41] uppercase'>
            {eyebrow}
          </m.p>
          <m.h2 id='workplaces-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {title} <em className='font-serif font-normal tracking-[-0.01em] text-[#4E5D41]'>{accent}</em>
          </m.h2>
          <m.p variants={FADE_UP} className='mt-6 max-w-md text-[17px] leading-relaxed text-pretty text-[#2E2B26]'>
            {body}
          </m.p>
          <m.div variants={FADE_UP} className='mt-8 flex flex-wrap items-center gap-x-7 gap-y-5 lg:mt-auto lg:pt-10'>
            <ArrowPillLink to={WORKPLACES_CTA.to}>{WORKPLACES_CTA.label}</ArrowPillLink>
            <Link to={WORKPLACES_CONTACT.to} className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>
              {WORKPLACES_CONTACT.label}
              <ArrowIcon />
            </Link>
          </m.div>
        </m.div>

        <m.div {...IN_VIEW} variants={STAGGER} className='lg:col-span-7'>
          <ul aria-label={WORKPLACES_DIRECTORY_LABEL} className='border-b border-[#1C1A17]/15'>
            {WORKPLACES.map((place, i) => (
              <DirectoryRow key={place.name} {...place} floor={WORKPLACES.length - i} />
            ))}
          </ul>
          <m.div variants={FADE_UP} className='mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4'>
            <p className='text-[14px] text-[#4A463F]'>{WORKPLACES_NOTE}</p>
            <Link to={WORKPLACES_MORE.to} className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>
              {WORKPLACES_MORE.label}
              <ArrowIcon />
            </Link>
          </m.div>
        </m.div>
      </div>
    </section>
  );
}
