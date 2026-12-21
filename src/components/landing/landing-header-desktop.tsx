import { Link } from "react-router";
import {
  BRAND_NAME
} from "./constants/landing-header-constants";
import type { LandingHeaderProps } from "./landing-header";
import { NavLinks } from "./utils/landing-header-shared-components";
import { ArrowPillLink } from "./utils/arrow-pill-link";


export const LandingHeaderDesktop = ({ scrolled }: LandingHeaderProps) => {
  return (
    <div className='sticky top-0 z-50'>
      <div className='px-4 pt-4'>
        <header
          className={`mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 rounded-full border bg-[#FDFCFA]/90 pr-2 pl-6 backdrop-blur-xs transition-shadow duration-500 ${
            scrolled
              ? 'border-[#E6E1D8] shadow-[0_12px_40px_-12px_rgba(28,26,23,0.18)]'
              : 'border-[#E6E1D8]/70 shadow-[0_4px_20px_-12px_rgba(28,26,23,0.12)]'
          }`}
        >
          <Link to='/' className='group flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
            <span className="font-['Instrument_Serif'] text-[28px] leading-none tracking-tight text-[#1C1A17]">
              Tidy<em className='text-[#5E6E4F]'>haus</em>
            </span>
            <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
          </Link>

          <NavLinks className='flex items-center' />

          <div className='flex items-center gap-1'>
            <ArrowPillLink to='/signin'>Book a visit</ArrowPillLink>
          </div>
        </header>
      </div>
    </div>
  );
};
