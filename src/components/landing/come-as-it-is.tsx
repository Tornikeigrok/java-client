import { m } from 'motion/react';
import { FADE_UP, IN_VIEW, LINE_DRAW, STAGGER } from './constants/landing-body-constants';
import { SKIP_LIST, SKIP_ROW, WELCOME, WELCOME_LAST, WELCOME_SKIPS } from './constants/landing-welcome-constants';

export function ComeAsItIs() {
  return (
    <section aria-labelledby='welcome-title' className='px-4'>
      <div className='mx-auto grid max-w-7xl gap-y-12 rounded-[28px] border border-[#5E6E4F]/20 bg-[#EEF0E4] px-6 py-14 lg:grid-cols-12 lg:gap-x-10 lg:px-16 lg:py-20'>
        <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-col lg:col-span-6'>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {WELCOME.eyebrow}
          </m.p>
          <m.h2
            id='welcome-title'
            variants={FADE_UP}
            className='mt-4 text-[52px] leading-[0.92] font-medium tracking-[-0.045em] whitespace-nowrap text-[#1C1A17] sm:text-[64px] lg:text-[clamp(4rem,6.6vw,8.5rem)]'
          >
            {WELCOME.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{WELCOME.accent}</em>
          </m.h2>
          <m.p variants={FADE_UP} className='mt-6 max-w-sm text-[17px] leading-relaxed text-pretty text-[#2E2B26] lg:mt-auto lg:pt-12 lg:text-[19px]'>
            {WELCOME.body}
          </m.p>
        </m.div>

        <m.ul {...IN_VIEW} variants={SKIP_LIST} className='divide-y divide-[#1C1A17]/12 border-t border-[#1C1A17]/12 lg:col-span-6 lg:col-start-7'>
          {WELCOME_SKIPS.map(({ chore, promise }) => (
            <m.li key={chore} variants={SKIP_ROW} className='py-6'>
              <h3 className='text-[28px] leading-tight font-medium tracking-[-0.04em] text-[#7A7368] lg:text-[34px]'>
                <span className='sr-only'>{WELCOME.title} </span>
                <s className='relative inline-block no-underline first-letter:uppercase'>
                  {chore}
                  <m.span
                    variants={LINE_DRAW}
                    className='absolute -inset-x-1.5 top-[56%] h-[3px] origin-left -rotate-1 rounded-full bg-[#5E6E4F]'
                    aria-hidden='true'
                  />
                </s>
              </h3>
              <p className='mt-2 max-w-md text-[16px] leading-relaxed text-pretty text-[#2E2B26] lg:text-[17px]'>{promise}</p>
            </m.li>
          ))}
          <m.li variants={SKIP_ROW} className='flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-7'>
            <h3 className='font-serif text-[40px] leading-none tracking-[-0.02em] text-[#5E6E4F] italic lg:text-[52px]'>{WELCOME_LAST.title}</h3>
            <p className='text-[16px] text-[#4A463F] lg:text-[17px]'>{WELCOME_LAST.text}</p>
          </m.li>
        </m.ul>
      </div>
    </section>
  );
}
