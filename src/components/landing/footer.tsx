import { Link } from 'react-router';
import { BRAND_NAME } from './constants/landing-header-constants';
import {
  FOOTER_BACK_TO_TOP,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  FOOTER_TAGLINE,
} from './constants/landing-footer-constants';

const UNDERLINE =
  'bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [background-position:0_100%] [background-size:0%_1px] transition-[background-size,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:[background-size:100%_1px] focus-visible:[background-size:100%_1px]';

const COLUMN_LINK = `text-[16px] text-[#2E2B26] hover:text-[#1C1A17] ${UNDERLINE}`;

export const Footer = () => {
  return (
    <div className='px-4'>
      <div className='rounded-t-[28px] bg-[#F1ECE3] px-6 lg:px-12'>
        <div className='flex flex-col gap-12 border-b border-[#1C1A17]/12 py-14 lg:flex-row lg:justify-between'>
          <div>
            <Link to='/' className='group inline-flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
              <span className='font-serif text-[40px] leading-none tracking-tight text-[#1C1A17]'>
                Dwell<em className='text-[#5E6E4F]'>ody</em>
              </span>
              <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
            </Link>
            <p className='mt-4 max-w-xs text-[16px] leading-relaxed text-[#4A463F]'>{FOOTER_TAGLINE}</p>
          </div>

          <nav aria-label='Footer' className='flex flex-wrap gap-x-20 gap-y-10'>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className='font-serif text-[22px] leading-none text-[#5E6E4F] italic'>{col.title}</p>
                <ul className={`mt-5 grid gap-x-10 gap-y-3 ${col.links.length > 1 ? 'grid-cols-2' : ''}`}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('/') ? (
                        <Link to={link.href} className={COLUMN_LINK}>{link.label}</Link>
                      ) : (
                        <a href={link.href} className={COLUMN_LINK}>{link.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className='flex flex-col gap-3 py-6 text-[14px] text-[#6B655B] sm:flex-row sm:items-center sm:justify-between'>
          <p>
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
          <ul className='flex items-center gap-6'>
            {FOOTER_LEGAL_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={`hover:text-[#1C1A17] ${UNDERLINE}`}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href='#' className='group inline-flex items-center gap-1.5 text-[#1C1A17]'>
                {FOOTER_BACK_TO_TOP}
                <span className='transition-transform duration-300 group-hover:-translate-y-0.5' aria-hidden='true'>↑</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
