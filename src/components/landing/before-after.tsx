import { m } from 'motion/react';
import { BEFORE_AFTER, FADE_UP, IN_VIEW, STAGGER, type Photo } from './constants/landing-body-constants';

const LINE = 'flex flex-col gap-5 lg:items-center lg:justify-between lg:gap-10';
const WORDS = 'block shrink-0 text-[52px] leading-[0.95] whitespace-nowrap sm:text-[80px] lg:text-[clamp(3.5rem,6.4vw,9.25rem)]';

function PantryPhoto({ photo, side }: { photo: Photo; side: string }) {
  return (
    <span className='relative block aspect-video w-full overflow-hidden rounded-[20px] bg-[#E4DFD4] lg:w-[47%]'>
      <img
        src={photo.src ?? undefined}
        srcSet={photo.srcSet}
        sizes={photo.sizes}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading='lazy'
        decoding='async'
        className={`absolute top-1/2 left-0 aspect-[16/10] h-auto w-full -translate-y-1/2 object-cover ${side}`}
      />
    </span>
  );
}

export function BeforeAfter() {
  return (
    <section aria-labelledby='before-after-title' className='mx-auto max-w-7xl px-6 lg:px-10'>
      <m.div {...IN_VIEW} variants={STAGGER}>
        <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
          {BEFORE_AFTER.eyebrow}
        </m.p>
        <h2 id='before-after-title' aria-label={`${BEFORE_AFTER.title} ${BEFORE_AFTER.accent}`} className='mt-8 grid gap-8 lg:mt-8'>
          <m.span variants={FADE_UP} className={`${LINE} lg:flex-row`}>
            <span className={`${WORDS} font-medium tracking-[-0.055em] text-[#1C1A17]`}>{BEFORE_AFTER.title}</span>{' '}
            <PantryPhoto photo={BEFORE_AFTER.before} side='object-left' />
          </m.span>{' '}
          <m.span variants={FADE_UP} className={`${LINE} lg:flex-row-reverse`}>
            <em className={`${WORDS} font-serif font-normal tracking-[-0.025em] text-[#5E6E4F]`}>{BEFORE_AFTER.accent}</em>{' '}
            <PantryPhoto photo={BEFORE_AFTER.after} side='object-right' />
          </m.span>
        </h2>
        <m.p variants={FADE_UP} className='mt-8 max-w-sm text-[17px] leading-relaxed text-[#2E2B26] lg:mt-8'>
          {BEFORE_AFTER.body}
        </m.p>
      </m.div>
    </section>
  );
}
