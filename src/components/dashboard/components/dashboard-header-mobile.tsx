import { AccountMenu, BrandLogo, headerBarClass } from '../utils/dashboard-header-shared-components';
import type { DashboardHeaderProps } from './dashboard-header';

// No nav bar on mobile: the avatar opens an anchored dropdown carrying sections, booking and account.
export const DashboardHeaderMobile = ({ user, scrolled, hidden, onLogout, isLoggingOut }: DashboardHeaderProps) => {
  return (
    <header className={headerBarClass(scrolled, hidden)}>
      <div className='flex h-14 items-center justify-between gap-3 px-4'>
        <BrandLogo className='text-[24px]' />
        <AccountMenu user={user} onLogout={onLogout} isLoggingOut={isLoggingOut} compact />
      </div>
    </header>
  );
};
