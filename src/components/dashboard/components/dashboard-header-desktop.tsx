import { Link } from 'react-router';
import { BOOK_VISIT_ROUTE } from '../constants/dashboard-header-constants';
import {
  AccountMenu,
  BrandLogo,
  GlideNav,
  PlusIcon,
  headerBarClass,
} from '../utils/dashboard-header-shared-components';
import type { DashboardHeaderProps } from './dashboard-header';

export const DashboardHeaderDesktop = ({ user, scrolled, hidden, onLogout, isLoggingOut }: DashboardHeaderProps) => {
  return (
    <header className={headerBarClass(scrolled, hidden)}>
      <div className='mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-8 px-8'>
        <BrandLogo />

        <GlideNav />

        <div className='flex items-center justify-end gap-3'>
          <Link
            to={BOOK_VISIT_ROUTE}
            className='group inline-flex h-9 items-center gap-2 rounded-full bg-[#5E6E4F]/10 pr-4 pl-1.5 text-[13px] font-medium text-[#4E5D41] transition-[background-color,transform] duration-300 hover:bg-[#5E6E4F]/15 active:scale-[0.97]'
          >
            {/* Flat olive tint, sitting in the bar like the nav does: no shadow, no lift */}
            <span className='grid size-6 place-items-center rounded-full bg-[#5E6E4F] text-[#FBFAF7]'>
              <PlusIcon className='size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-90' />
            </span>
            Book a visit
          </Link>
          <span aria-hidden='true' className='h-5 w-px bg-[#E6E1D8]' />
          <AccountMenu user={user} onLogout={onLogout} isLoggingOut={isLoggingOut} />
        </div>
      </div>
    </header>
  );
};
