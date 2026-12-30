import { Link } from 'react-router';
import { FOOTER_LEGAL_LINKS } from '@/components/landing/constants/landing-footer-constants';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LEGAL_COPY, LEGAL_FOCUS } from '../constants/legal-constants';

export const SiteFooter = () => (
  <footer className='mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[#1C1A17]/12 px-6 py-8 text-[14px] text-[#5F594F] lg:px-10'>
    <p>
      © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
    </p>
    <nav aria-label={LEGAL_COPY.legalNav} className='flex gap-6'>
      {FOOTER_LEGAL_LINKS.map((link) => (
        <Link key={link.to} to={link.to} className={`hover:text-[#1C1A17] hover:underline hover:underline-offset-4 ${LEGAL_FOCUS}`}>
          {link.label}
        </Link>
      ))}
    </nav>
  </footer>
);
