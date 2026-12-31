import { LazyMotion, MotionConfig } from 'motion/react';
import { Link } from 'react-router';
import { Faq } from '@/components/landing/faq';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { ArrowIcon, CheckIcon } from '@/components/landing/utils/icons';
import { loadMotionFeatures } from '@/components/landing/utils/load-motion-features';
import { SiteFooter } from '@/components/legal/components/site-footer';
import { SiteHeader } from '@/components/legal/components/site-header';
import { SERVICE_LINKS } from '@/constants/services';
import { RELATED_SERVICES_TITLE, serviceSchema, serviceUrl, type ServiceContent } from './constants/service-page-constants';

const SECTION = 'mx-auto max-w-7xl px-6 lg:px-10';
const H2 = 'text-[44px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[52px] lg:text-[56px]';
const ACCENT = 'font-serif font-normal tracking-[-0.01em] text-[#4E5D41]';

function TextLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className='group inline-flex items-center gap-1.5 border-b border-[#1C1A17]/40 pb-0.5 text-[15px] transition-colors hover:border-[#1C1A17]'>
      {label}
      <ArrowIcon />
    </Link>
  );
}

function Hero({ hero, cta, contact }: Pick<ServiceContent, 'hero' | 'cta' | 'contact'>) {
  return (
    <section aria-labelledby='service-title' className={`${SECTION} pt-14 pb-20 lg:pt-24 lg:pb-28`}>
      <p className='text-[13px] font-semibold tracking-[0.18em] text-[#4E5D41] uppercase'>{hero.eyebrow}</p>
      <h1 id='service-title' className='mt-5 text-[min(14vw,50px)] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[72px] lg:text-[96px]'>
        {hero.title} <em className={ACCENT}>{hero.accent}</em>
      </h1>
      <p className='mt-8 max-w-xl text-[17px] leading-relaxed text-pretty text-[#2E2B26] lg:text-[19px]'>{hero.body}</p>
      <div className='mt-10 flex flex-wrap items-center gap-x-7 gap-y-5'>
        <ArrowPillLink to={cta.to}>{cta.label}</ArrowPillLink>
        <TextLink {...contact} />
      </div>
    </section>
  );
}

function Places({ placesHeading, places }: Pick<ServiceContent, 'placesHeading' | 'places'>) {
  return (
    <section aria-labelledby='service-places' className='px-4'>
      <div className='mx-auto max-w-7xl rounded-[28px] bg-[#E6E7D7] px-6 py-14 sm:px-10 lg:px-16 lg:py-20'>
        <h2 id='service-places' className={H2}>
          {placesHeading.title} <em className={ACCENT}>{placesHeading.accent}</em>
        </h2>
        <ul className='mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:mt-16'>
          {places.map((place) => (
            <li key={place.name} className='border-t border-[#1C1A17]/15 pt-6'>
              <h3 className='text-[28px] leading-tight font-medium tracking-[-0.035em]'>{place.name}</h3>
              <p className='mt-3 max-w-md text-[16px] leading-relaxed text-pretty text-[#2E2B26]'>{place.body}</p>
              <ul className='mt-5 flex flex-col gap-2.5 text-[15px] text-[#2E2B26]'>
                {place.spaces.map((space) => (
                  <li key={space} className='flex items-center gap-3'>
                    <CheckIcon className='size-4 shrink-0 text-[#4E5D41]' />
                    {space}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Steps({ stepsHeading, steps }: Pick<ServiceContent, 'stepsHeading' | 'steps'>) {
  return (
    <section aria-labelledby='service-steps' className={`${SECTION} py-24 lg:py-32`}>
      <h2 id='service-steps' className={H2}>
        {stepsHeading.title} <em className={ACCENT}>{stepsHeading.accent}</em>
      </h2>
      <ol className='mt-12 grid gap-10 lg:mt-16 lg:grid-cols-3 lg:gap-12'>
        {steps.map((step, i) => (
          <li key={step.title} className='border-t border-[#1C1A17]/15 pt-6'>
            <span aria-hidden='true' className='font-serif text-[32px] leading-none text-[#5E6E4F]'>{i + 1}</span>
            <h3 className='mt-5 text-[24px] leading-tight font-medium tracking-[-0.03em]'>{step.title}</h3>
            <p className='mt-3 max-w-sm text-[16px] leading-relaxed text-pretty text-[#4A463F]'>{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Limits({ limits }: Pick<ServiceContent, 'limits'>) {
  return (
    <section aria-labelledby='service-limits' className='px-4'>
      <div className='mx-auto grid max-w-7xl gap-10 rounded-[28px] bg-[#F1ECE3] px-6 py-14 sm:px-10 lg:grid-cols-12 lg:px-16 lg:py-20'>
        <div className='lg:col-span-5'>
          <h2 id='service-limits' className='text-[34px] leading-tight font-medium tracking-[-0.04em] sm:text-[40px]'>{limits.title}</h2>
          <p className='mt-4 max-w-sm text-[17px] leading-relaxed text-[#2E2B26]'>{limits.body}</p>
        </div>
        <ul className='divide-y divide-[#1C1A17]/15 border-y border-[#1C1A17]/15 text-[17px] leading-snug lg:col-span-7'>
          {limits.items.map((item) => (
            <li key={item} className='py-4'>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Closing({ closing, cta }: Pick<ServiceContent, 'closing' | 'cta'>) {
  return (
    <section aria-labelledby='service-closing' className={`${SECTION} flex flex-col items-start border-t border-[#1C1A17]/12 py-20 lg:py-28`}>
      <h2 id='service-closing' className={H2}>
        {closing.title} <em className={ACCENT}>{closing.accent}</em>
      </h2>
      <p className='mt-6 text-[17px] leading-relaxed text-[#2E2B26]'>{closing.body}</p>
      <div className='mt-8 flex flex-wrap items-center gap-x-7 gap-y-5'>
        <ArrowPillLink to={cta.to}>{cta.label}</ArrowPillLink>
        <TextLink {...closing.home} />
      </div>
    </section>
  );
}

function Related({ route }: Pick<ServiceContent, 'route'>) {
  return (
    <nav aria-labelledby='service-related' className={`${SECTION} border-t border-[#1C1A17]/12 py-14 lg:py-16`}>
      <h2 id='service-related' className='text-[24px] leading-tight font-medium tracking-[-0.03em]'>{RELATED_SERVICES_TITLE}</h2>
      <ul className='mt-6 flex flex-wrap gap-x-8 gap-y-5'>
        {SERVICE_LINKS.filter(({ href }) => href !== route).map(({ label, href }) => (
          <li key={href}>
            <TextLink to={href} label={label} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const ServicePage = ({ content }: { content: ServiceContent }) => (
  <div className='min-h-screen bg-[#FBFAF7] text-[#1C1A17]'>
    <title>{content.meta.title}</title>
    <meta name='description' content={content.meta.description} />
    <link rel='canonical' href={serviceUrl(content.route)} />
    <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: serviceSchema(content) }} />

    <SiteHeader />
    <main>
      <Hero {...content} />
      <Places {...content} />
      <Steps {...content} />
      <Limits {...content} />
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion='user'>
          <Faq heading={content.faqHeading} faqs={content.faqs} />
        </MotionConfig>
      </LazyMotion>
      <Closing {...content} />
      <Related {...content} />
    </main>
    <SiteFooter />
  </div>
);
