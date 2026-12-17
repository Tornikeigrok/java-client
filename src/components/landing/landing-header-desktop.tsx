import { Link } from "react-router";
import {
  BRAND_NAME
} from "./constants/landing-header-constants";
import type { LandingHeaderProps } from "./landing-header";
import { Announcement, NavLinks } from "./utils/landing-header-shared-components";


export const LandingHeaderDesktop = ({ scrolled }: LandingHeaderProps) => {
  return (
    <div className='sticky top-0 z-50'>

      {/* Announcement component */}
      <Announcement className='overflow-hidden bg-[#1C1A17] text-[#EDE9E1] transition-all duration-500' scrolled={scrolled}/>

      <div className={`px-4 transition-all duration-500 ${scrolled ? 'pt-3' : 'pt-5'}`}>
        <header
          className={`mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-full border bg-[#FDFCFA]/90 pr-2 pl-6 backdrop-blur-xl transition-all duration-500 ${
            scrolled
              ? 'h-14 border-[#E6E1D8] shadow-[0_12px_40px_-12px_rgba(28,26,23,0.18)]'
              : 'h-16 border-[#E6E1D8]/70 shadow-[0_4px_20px_-12px_rgba(28,26,23,0.12)]'
          }`}
        >
          <Link to='/' className='group flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
            <span className="font-['Instrument_Serif'] text-[28px] leading-none tracking-tight text-[#1C1A17]">
              Tidy<em className='text-[#5E6E4F]'>haus</em>
            </span>
            <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
          </Link>

          {/* NavLinks component */}
          <NavLinks className='flex items-center gap-8'/>

          <div className='flex items-center gap-1'>
            <Link to='/login' className='inline-flex px-4 py-2.5 text-[14px] text-[#4A463F] transition-colors hover:text-[#1C1A17]'>
              Log in
            </Link>
            <Link
              to='/book'
              className='group inline-flex h-11 items-center gap-3 rounded-full bg-[#1C1A17] pr-1.5 pl-5 text-[14px] font-medium text-[#FBFAF7] transition-colors hover:bg-[#2E2B26]'
            >
              Book a visit
              <span className='grid size-8 place-items-center overflow-hidden rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
                <svg viewBox='0 0 24 24' className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  aria-hidden='true'>
                  <path d='M5 12h14M13 6l6 6-6 6' />
                </svg>
              </span>
            </Link>
          </div>
        </header>
      </div>
    </div>
  );
};
