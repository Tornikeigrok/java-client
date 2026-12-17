import { Link } from "react-router";
import { BRAND_NAME, MENU_ITEM_STAGGER_MS, navLinks } from "./constants/landing-header-constants";
import type { LandingHeaderProps } from "./landing-header";
import { Announcement } from "./utils/landing-header-shared-components";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/radix-dropdown";

const stagger = (i: number) => ({ animationDelay: `${i * MENU_ITEM_STAGGER_MS}ms` });

export const LandingHeaderMobile = ({ scrolled }: LandingHeaderProps) => {
  return (
    <div className='sticky top-0 z-50'>
      <Announcement className='overflow-hidden bg-[#1C1A17] text-[#EDE9E1] transition-all duration-500 [&_p]:px-4 [&_p]:text-[11.5px]' scrolled={scrolled} />

      <div className={`px-3 transition-all duration-500 ${scrolled ? 'pt-2' : 'pt-3'}`}>
        <header
          className={`flex h-14 items-center justify-between gap-3 rounded-full border bg-[#FDFCFA]/90 pr-1.5 pl-5 backdrop-blur-xl transition-all duration-500 ${
            scrolled
              ? 'border-[#E6E1D8] shadow-[0_12px_40px_-12px_rgba(28,26,23,0.18)]'
              : 'border-[#E6E1D8]/70 shadow-[0_4px_20px_-12px_rgba(28,26,23,0.12)]'
          }`}
        >
          <Link to='/' className='flex items-baseline gap-1' aria-label={`${BRAND_NAME} home`}>
            <span className="font-['Instrument_Serif'] text-[24px] leading-none tracking-tight text-[#1C1A17]">
              Tidy<em className='text-[#5E6E4F]'>haus</em>
            </span>
            <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
          </Link>

          <div className='flex items-center gap-1'>
            <Link
              to='/book'
              className='inline-flex h-11 items-center rounded-full bg-[#1C1A17] px-5 text-[14px] font-medium text-[#FBFAF7] active:bg-[#2E2B26]'
            >
              Book
            </Link>

            <DropdownMenu>
              {/* Two lines that fold into an X while the menu is open */}
              <DropdownMenuTrigger
                aria-label='Menu'
                className='group relative grid size-11 place-items-center rounded-full text-[#1C1A17] transition-colors active:bg-[#EFEBE3] data-[state=open]:bg-[#EFEBE3]'
              >
                <span className='absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-300 -translate-y-[4px] group-data-[state=open]:translate-y-0 group-data-[state=open]:rotate-45' />
                <span className='absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-300 translate-x-[3px] translate-y-[4px] scale-x-70 group-data-[state=open]:translate-x-0 group-data-[state=open]:translate-y-0 group-data-[state=open]:scale-x-100 group-data-[state=open]:-rotate-45' />
              </DropdownMenuTrigger>

              <DropdownMenuContent className='w-[calc(100vw-24px)] max-w-sm'>
                <DropdownMenuLabel>Explore</DropdownMenuLabel>

                {navLinks.map((link, i) => (
                  <DropdownMenuItem key={link.href} asChild className='group/item motion-safe:animate-item-in' style={stagger(i)}>
                    <a href={link.href}>
                      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                        <span className="font-['Instrument_Serif'] text-[24px] leading-tight">{link.label}</span>
                        <span className='text-[13px] text-[#7A7368]'>{link.description}</span>
                      </span>
                      <span className='grid size-8 shrink-0 place-items-center rounded-full border border-[#E6E1D8] text-[#5E6E4F] transition-all duration-300 group-data-highlighted/item:border-[#5E6E4F] group-data-highlighted/item:bg-[#5E6E4F] group-data-highlighted/item:text-[#FBFAF7]'>
                        <svg viewBox='0 0 24 24' className='size-3.5 transition-transform duration-300 group-data-highlighted/item:-rotate-45' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                          <path d='M5 12h14M13 6l6 6-6 6' />
                        </svg>
                      </span>
                    </a>
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                <div className='grid grid-cols-2 gap-2 p-1 motion-safe:animate-item-in' style={stagger(navLinks.length)}>
                  <DropdownMenuItem asChild className='justify-center border border-[#E6E1D8] py-3 data-highlighted:bg-[#F1EDE5]'>
                    <Link to='/login'>Log in</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className='justify-center bg-[#1C1A17] py-3 font-medium text-[#FBFAF7] data-highlighted:bg-[#2E2B26] data-highlighted:text-[#FBFAF7]'>
                    <Link to='/book'>Book a visit</Link>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
      </div>
    </div>
  );
};
