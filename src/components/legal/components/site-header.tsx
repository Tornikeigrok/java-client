import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { LEGAL_COPY } from '../constants/legal-constants';
import { Wordmark } from '@/ui/wordmark';

export const SiteHeader = () => (
  <header className='mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 lg:px-10'>
    <Link
      to='/'
      className='rounded-sm font-serif text-[28px] leading-none tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6E4F]'
      aria-label={`${BRAND_NAME} home`}
    >
      <Wordmark />
    </Link>
    <ArrowPillLink to={LEGAL_COPY.bookTo}>{LEGAL_COPY.book}</ArrowPillLink>
  </header>
);
