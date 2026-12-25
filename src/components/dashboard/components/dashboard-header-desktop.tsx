import { useLocation } from 'react-router';
import { BOOKING_ROUTES, DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';
import {
  AccountMenu,
  BrandLogo,
  GlideNav,
  headerBarClass,
} from '../utils/dashboard-header-shared-components';
import type { DashboardHeaderProps } from './dashboard-header';
import { DashboardNextVisit } from './dashboard-next-visit';

export const DashboardHeaderDesktop = ({ 
  user, scrolled, onLogout, isLoggingOut}: DashboardHeaderProps) => {
  const { pathname } = useLocation();

  return (
    <header className={headerBarClass(scrolled)}>
      <div className='mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-8 px-8'>
        <BrandLogo />

        <GlideNav />

        <div className='flex items-center justify-end gap-3'>
          {pathname !== DASHBOARD_HOME_ROUTE && !BOOKING_ROUTES.includes(pathname) && <DashboardNextVisit />}
          <AccountMenu user={user} onLogout={onLogout} isLoggingOut={isLoggingOut} />
        </div>
      </div>
    </header>
  );
};
