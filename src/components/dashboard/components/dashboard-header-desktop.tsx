import { Link, NavLink } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/radix-dropdown';
import { 
  BOOK_VISIT_ROUTE, 
  DASHBOARD_HOME_ROUTE, 
  dashboardNavLinks 
} from '../constants/dashboard-header-constants';
import {
  AccountSummary,
  ArrowIcon,
  BrandLogo,
  ChevronIcon,
  LogoutIcon,
  UserAvatar,
  headerSurfaceClass,
} from '../utils/dashboard-header-shared-components';
import type { DashboardHeaderProps } from './dashboard-header';

const accountLinks = dashboardNavLinks.filter((link) => link.label === 'Settings' || link.label === 'Billing');

export const DashboardHeaderDesktop = ({ user, scrolled, onLogout, isLoggingOut }: DashboardHeaderProps) => {
  return (
    <div className='sticky top-0 z-50'>
      <div className='px-4 pt-4'>
        <header className={`mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 rounded-full pr-2 pl-6 ${headerSurfaceClass(scrolled)}`}>
          <BrandLogo />

          {/* Recessed track; the active section lifts out of it as a raised chip */}
          <nav aria-label='Dashboard' className='flex items-center gap-1 rounded-full bg-[#F1EDE5] p-1'>
            {dashboardNavLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === DASHBOARD_HOME_ROUTE}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-[14px] transition-all duration-300 ${
                    isActive
                      ? 'bg-[#FDFCFA] text-[#1C1A17] shadow-[0_1px_2px_rgba(28,26,23,0.08),0_0_0_1px_#E6E1D8]'
                      : 'text-[#7A7368] hover:text-[#1C1A17]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className='flex items-center justify-end gap-2'>
            <Link
              to={BOOK_VISIT_ROUTE}
              className='group inline-flex h-11 items-center gap-3 rounded-full bg-[#1C1A17] pr-1.5 pl-5 text-[14px] font-medium text-[#FBFAF7] transition-colors hover:bg-[#2E2B26]'
            >
              Book a visit
              <span className='grid size-8 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
                <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45' />
              </span>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label='Account menu'
                className='group flex h-11 items-center gap-2 rounded-full pr-3 pl-1 text-[#1C1A17] transition-colors outline-none hover:bg-[#F1EDE5] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 data-[state=open]:bg-[#F1EDE5]'
              >
                <UserAvatar user={user} />
                <span className='text-[14px] font-medium'>{user.firstName}</span>
                <ChevronIcon className='size-4 text-[#7A7368] transition-transform duration-300 group-data-[state=open]:rotate-180' />
              </DropdownMenuTrigger>

              <DropdownMenuContent className='w-80'>
                <AccountSummary user={user} />
                <DropdownMenuSeparator />

                {accountLinks.map((link) => (
                  <DropdownMenuItem key={link.to} asChild>
                    <Link to={link.to}>
                      <span className='flex flex-col gap-0.5'>
                        {link.label}
                        <span className='text-[12px] text-[#7A7368]'>{link.description}</span>
                      </span>
                    </Link>
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={isLoggingOut}
                  onSelect={onLogout}
                  className='text-[#7A7368] data-highlighted:text-[#1C1A17]'
                >
                  <LogoutIcon />
                  {isLoggingOut ? 'Logging out…' : 'Log out'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
      </div>
    </div>
  );
};
