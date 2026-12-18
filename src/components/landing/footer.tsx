import { Link } from 'react-router';
import { BRAND_NAME } from './constants/landing-header-constants';
import {
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  FOOTER_SERVICE_AREA,
  FOOTER_TAGLINE,
} from './constants/landing-footer-constants';

const SERIF = "font-['Instrument_Serif']";
const LINK = 'text-[15px] text-[#4A463F] transition-colors hover:text-[#1C1A17]';

function BottomBar() {
    return (
        <div className='mt-16 px-6 lg:px-10'>
          <div className='flex flex-col gap-4 border-t border-[#E6E1D8] pt-6 mb-8 text-[14px] text-[#7A7368] sm:flex-row sm:items-center sm:justify-between'>
            <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
            <ul className='flex gap-6'>
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className='transition-colors hover:text-[#1C1A17]'>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
    )
}

export const Footer = () => {
  return (
    <div className='relative max-w-7xl mx-auto overflow-hidden pt-20 lg:pt-28'>
      <div className='mx-auto grid gap-14 px-6 lg:grid-cols-12 lg:px-10'>
        {/* Brand */}
        <div className='lg:col-span-5'>
          <Link to='/' className='group inline-flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
            <span className={`${SERIF} text-[40px] leading-none tracking-tight text-[#1C1A17]`}>
              Tidy<em className='text-[#5E6E4F]'>haus</em>
            </span>
            <span className='size-2 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
          </Link>
          <p className='mt-5 max-w-sm text-[16px] leading-relaxed text-[#4A463F]'>{FOOTER_TAGLINE}</p>
          <p className='mt-6 inline-flex items-center gap-2 rounded-full bg-[#DDE3D3] px-4 py-2 text-[13px] text-[#3E4A34]'>
            <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
            {FOOTER_SERVICE_AREA}
          </p>
        </div>

        {/* Link columns */}
        <nav aria-label='Footer' className='grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7'>
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className='text-[13px] font-semibold tracking-[0.18em] text-[#3E4A34] uppercase'>{col.title}</p>
              <ul className='mt-5 flex flex-col gap-3'>
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a href={link.href} className={LINK}>{link.label}</a>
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

      {/* Bottom bar */}
      <BottomBar />
      
    </div>
  );
};
