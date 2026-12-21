import { Link, useLocation } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/radix-dropdown';
import { 
    BOOK_VISIT_ROUTE, 
    DASHBOARD_MENU_STAGGER_MS, 
    dashboardNavLinks 
} from '../constants/dashboard-header-constants';
import {
  AccountSummary,
  ArrowIcon,
  BrandLogo,
  LogoutIcon,
  UserAvatar,
  headerSurfaceClass,
} from '../utils/dashboard-header-shared-components';
import type { DashboardHeaderProps } from './dashboard-header';

const stagger = (i: number) => ({ animationDelay: `${i * DASHBOARD_MENU_STAGGER_MS}ms` });

export const DashboardHeaderMobile = ({ user, scrolled, onLogout, isLoggingOut }: DashboardHeaderProps) => {
  const { pathname } = useLocation();
  const active = dashboardNavLinks.find((link) => link.to === pathname);

  return (
    <div className='sticky top-0 z-50'>
      <div className='px-3 pt-3'>
        <header className={`flex h-14 items-center justify-between gap-3 rounded-full pr-1.5 pl-5 ${headerSurfaceClass(scrolled)}`}>
          <div className='flex min-w-0 items-baseline gap-3'>
            <BrandLogo className='text-[24px]' />
            {/* Current section as a breadcrumb, so the collapsed header still says where you are */}
            {active && <span className='truncate text-[13px] text-[#7A7368]'>/ {active.label}</span>}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label='Account and navigation'
              className='grid size-11 shrink-0 place-items-center rounded-full outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 data-[state=open]:ring-2 data-[state=open]:ring-[#5E6E4F]/30'
            >
              <UserAvatar user={user} />
            </DropdownMenuTrigger>

            <DropdownMenuContent className='w-[calc(100vw-24px)] max-w-sm'>
              <AccountSummary user={user} />
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Navigate</DropdownMenuLabel>

              {dashboardNavLinks.map((link, i) => {
                const isActive = link.to === pathname;
                return (
                  <DropdownMenuItem key={link.to} asChild className='group/item motion-safe:animate-item-in' style={stagger(i)}>
                    <Link to={link.to} aria-current={isActive ? 'page' : undefined}>
                      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                        <span className="flex items-center gap-2 font-['Instrument_Serif'] text-[24px] leading-tight">
                          {link.label}
                          {isActive && <span className='size-1.5 rounded-full bg-[#5E6E4F]' />}
                        </span>
                        <span className='text-[13px] text-[#7A7368]'>{link.description}</span>
                      </span>
                      <span className='grid size-8 shrink-0 place-items-center rounded-full border border-[#E6E1D8] text-[#5E6E4F] transition-all duration-300 group-data-highlighted/item:border-[#5E6E4F] group-data-highlighted/item:bg-[#5E6E4F] group-data-highlighted/item:text-[#FBFAF7]'>
                        <ArrowIcon className='size-3.5 transition-transform duration-300 group-data-highlighted/item:-rotate-45' />
                      </span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}

              <DropdownMenuSeparator />

              <div className='grid grid-cols-2 gap-2 p-1 motion-safe:animate-item-in' style={stagger(dashboardNavLinks.length)}>
                <DropdownMenuItem
                  disabled={isLoggingOut}
                  onSelect={onLogout}
                  className='justify-center border border-[#E6E1D8] py-3 data-highlighted:bg-[#F1EDE5]'
                >
                  <LogoutIcon />
                  {isLoggingOut ? 'Logging out…' : 'Log out'}
                </DropdownMenuItem>
                <DropdownMenuItem asChild className='justify-center bg-[#1C1A17] py-3 font-medium text-[#FBFAF7] data-highlighted:bg-[#2E2B26] data-highlighted:text-[#FBFAF7]'>
                  <Link to={BOOK_VISIT_ROUTE}>Book a visit</Link>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
      </div>
    </div>
  );
};
