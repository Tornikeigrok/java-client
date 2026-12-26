import { Link } from 'react-router';
import { FOOTER_LEGAL_LINKS } from '@/components/landing/constants/landing-footer-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { LEGAL_COPY, LEGAL_EMAIL, LEGAL_UPDATED, type LegalBlock, type LegalDocument } from './constants/legal-constants';

const FOCUS = 'rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6E4F]';

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p>{block}</p>;
  return (
    <ul className='flex list-disc flex-col gap-2 pl-5 marker:text-[#5E6E4F]'>
      {block.map((item) => (
        <li key={item} className='pl-1'>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function LegalPage({ document }: { document: LegalDocument }) {
  const { meta, title, accent, intro, summary, sections } = document;

  return (
    <div className='min-h-screen bg-[#FBFAF7] text-[#1C1A17]'>
      <title>{meta.title}</title>
      <meta name='description' content={meta.description} />

      <header className='mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10'>
        <Link to='/' className={`font-serif text-[28px] leading-none tracking-tight ${FOCUS}`} aria-label={`${BRAND_NAME} home`}>
          Tidy<em className='text-[#5E6E4F]'>haus</em>
        </Link>
        <ArrowPillLink to={LEGAL_COPY.bookTo}>{LEGAL_COPY.book}</ArrowPillLink>
      </header>

      <main className='mx-auto max-w-7xl px-6 pt-14 pb-24 lg:px-10 lg:pt-24 lg:pb-32'>
        <h1 className='text-[52px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[72px] lg:text-[96px]'>
          {title} <em className='font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{accent}</em>
        </h1>
        <div className='mt-8 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-10'>
          <div className='lg:col-span-5'>
            <p className='max-w-md text-[17px] leading-relaxed text-[#2E2B26]'>{intro}</p>
            <p className='mt-6 text-[14px] text-[#5F594F]'>
              {LEGAL_COPY.updated} {LEGAL_UPDATED}
            </p>
          </div>
          <section aria-labelledby='legal-summary' className='rounded-[28px] bg-[#E6E7D7] p-6 sm:p-10 lg:col-span-7'>
            <h2 id='legal-summary' className='font-serif text-[30px] leading-none tracking-[-0.01em]'>
              {LEGAL_COPY.summary}
            </h2>
            <ul className='mt-6 divide-y divide-[#1C1A17]/15 border-t border-[#1C1A17]/15'>
              {summary.map((point) => (
                <li key={point} className='py-4 text-[17px] leading-snug tracking-[-0.01em] last:pb-0'>
                  {point}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className='mt-20 grid gap-12 lg:mt-28 lg:grid-cols-12 lg:gap-10'>
          <nav aria-label={LEGAL_COPY.contents} className='self-start lg:sticky lg:top-10 lg:col-span-4 lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto'>
            <p className='text-[14px] font-medium text-[#5E6E4F]'>{LEGAL_COPY.contents}</p>
            <ol className='mt-4 flex flex-col gap-2.5 p-1 text-[15px] text-[#4A463F]'>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={`transition-colors hover:text-[#1C1A17] hover:underline hover:underline-offset-4 ${FOCUS}`}>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className='lg:col-span-7 lg:col-start-6'>
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className='scroll-mt-10 border-t border-[#1C1A17]/12 py-10 first:border-t-0 first:pt-0'>
                <h2 id={`${section.id}-title`} className='text-[26px] leading-tight font-medium tracking-[-0.035em] sm:text-[32px]'>
                  {section.title}
                </h2>
                <div className='mt-5 flex max-w-2xl flex-col gap-4 text-[17px] leading-relaxed text-[#2E2B26]'>
                  {section.body.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </div>
              </section>
            ))}

            <div className='rounded-[28px] bg-[#F1ECE3] p-6 sm:p-10'>
              <p className='font-serif text-[34px] leading-none tracking-[-0.015em]'>{LEGAL_COPY.question}</p>
              <p className='mt-3 text-[16px] text-[#2E2B26]'>{LEGAL_COPY.answer}</p>
              <a href={`mailto:${LEGAL_EMAIL}`} className={`mt-6 inline-block border-b border-[#1C1A17]/40 pb-0.5 text-[17px] font-medium transition-colors hover:border-[#1C1A17] ${FOCUS}`}>
                {LEGAL_EMAIL}
              </a>
            </div>
          </div>
        </div>
      </main>

      <footer className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[#1C1A17]/12 px-6 py-8 text-[14px] text-[#5F594F] lg:px-10'>
        <p>
          © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
        </p>
        <nav aria-label={LEGAL_COPY.legalNav} className='flex gap-6'>
          {FOOTER_LEGAL_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className={`hover:text-[#1C1A17] hover:underline hover:underline-offset-4 ${FOCUS}`}>
              {link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
