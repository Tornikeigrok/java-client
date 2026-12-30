import { m } from 'motion/react';
import { FADE_UP, FAQ_PROMISES, IN_VIEW, STAGGER, type FAQS, type FAQ_HEADING } from './constants/landing-body-constants';
import { CheckIcon } from './utils/icons';

const faqSchema = (faqs: typeof FAQS) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  });

const qLabel = (i: number) => `Q.${String(i + 1).padStart(2, '0')}`;

export function Faq({ heading, faqs }: { heading: typeof FAQ_HEADING; faqs: typeof FAQS }) {
  return (
    <section id='faq' aria-labelledby='faq-title' className='mx-auto grid max-w-7xl scroll-mt-28 gap-14 px-6 py-28 lg:grid-cols-12 lg:gap-x-10 lg:px-10 lg:py-36'>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: faqSchema(faqs) }} />

      <m.div {...IN_VIEW} variants={STAGGER} className='lg:col-span-4'>
        <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
          {heading.eyebrow}
        </m.p>
        <m.h2 id='faq-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
          {heading.title}{' '}
          <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{heading.accent}</em>
        </m.h2>
        <m.p variants={FADE_UP} className='mt-6 max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {heading.aside}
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
        {faqs.map((faq, i) => (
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
