import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { SiteFooter } from '@/components/legal/components/site-footer';
import { SiteHeader } from '@/components/legal/components/site-header';
import { NOT_FOUND_COPY as COPY, NOT_FOUND_META } from '@/constants/not-found';

export const NotFoundPage = () => (
  <div className='flex min-h-screen flex-col bg-[#FBFAF7] text-[#1C1A17]'>
    <title>{NOT_FOUND_META.title}</title>
    <meta name='robots' content='noindex' />

    <SiteHeader />
    <main className='mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-center px-6 py-20 lg:px-10'>
      <h1 className='text-[52px] leading-[0.95] font-medium tracking-[-0.045em] sm:text-[72px] lg:text-[96px]'>
        {COPY.title} <em className='font-serif font-normal tracking-[-0.02em] text-[#5E6E4F]'>{COPY.accent}</em>
      </h1>
      <p className='mt-6 mb-10 max-w-md text-[17px] leading-relaxed text-pretty text-[#2E2B26]'>{COPY.body}</p>
      <ArrowPillLink to={COPY.home.to}>{COPY.home.label}</ArrowPillLink>
    </main>
    <SiteFooter />
  </div>
);
