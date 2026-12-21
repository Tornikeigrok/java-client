import { Link } from 'react-router';
import { BRAND_NAME } from './constants/landing-header-constants';
import {
  FOOTER_BACK_TO_TOP,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  FOOTER_SERVICE_AREA,
  FOOTER_TAGLINE,
} from './constants/landing-footer-constants';

const SERIF = "font-['Instrument_Serif']";
const UNDERLINE =
  'bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [background-position:0_100%] [background-size:0%_1px] transition-[background-size,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:[background-size:100%_1px] focus-visible:[background-size:100%_1px]';

function Wordmark() {
  return (
    <svg viewBox='0 0 1000 190' className='block w-full' aria-hidden='true'>
      <text x='0' y='250' textLength='1000' lengthAdjust='spacingAndGlyphs' className={SERIF} fontSize='330' fill='#1C1A17' fillOpacity='0.06'>
        Tidy
        <tspan fontStyle='italic' fill='#5E6E4F' fillOpacity='0.16'>
          haus
        </tspan>
      </text>
    </svg>
  );
}

export const Footer = () => {
  return (
    <div className='px-4 pt-24 lg:pt-32'>
      <div className='mx-auto max-w-7xl overflow-hidden rounded-t-[28px] bg-[#F1ECE3]'>
        <div className='grid gap-14 px-6 pt-16 lg:grid-cols-12 lg:px-12 lg:pt-20'>
          <div className='lg:col-span-5'>
            <Link to='/' className='group inline-flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
              <span className={`${SERIF} text-[40px] leading-none tracking-tight text-[#1C1A17]`}>
                Tidy<em className='text-[#5E6E4F]'>haus</em>
              </span>
              <span className='size-2 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
            </Link>
            <p className='mt-5 max-w-sm text-[16px] leading-relaxed text-[#4A463F]'>{FOOTER_TAGLINE}</p>
            <p className='mt-7 inline-flex items-center gap-2.5 rounded-full border border-[#1C1A17]/10 bg-[#FBFAF7]/70 px-4 py-2 text-[13px] text-[#3E4A34]'>
              <span className='relative grid size-2 place-items-center'>
                <span className='absolute size-2 rounded-full bg-[#5E6E4F]/40 motion-safe:animate-ping' />
                <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
              </span>
              {FOOTER_SERVICE_AREA}
            </p>
          </div>

          <nav aria-label='Footer' className='grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:col-start-6'>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className='max-sm:last:col-span-2'>
                <p className='text-[12px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>{col.title}</p>
                <ul className='mt-5 flex flex-col gap-3'>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a href={link.href} className={`text-[15px] text-[#2E2B26] hover:text-[#1C1A17] ${UNDERLINE}`}>
                          {link.label}
                        </a>
                      ) : (
                        <span className='text-[15px] text-[#7A7368]'>{link.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className='mx-6 mt-16 flex flex-col gap-4 border-t border-[#1C1A17]/10 pt-6 text-[14px] text-[#7A7368] sm:flex-row sm:items-center sm:justify-between lg:mx-12'>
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
                <span className='grid size-7 place-items-center rounded-full border border-[#1C1A17]/15 transition-[background-color,color,translate] duration-300 group-hover:-translate-y-0.5 group-hover:bg-[#1C1A17] group-hover:text-[#FBFAF7]' aria-hidden='true'>
                  <svg viewBox='0 0 24 24' className='size-3.5' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <path d='M12 19V5M6 11l6-6 6 6' />
                  </svg>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div className='mt-10 px-6 lg:px-12'>
          <Wordmark />
        </div>
      </div>
    </div>
  );
};
