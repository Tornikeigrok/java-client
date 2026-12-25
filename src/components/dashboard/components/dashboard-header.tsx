import { useIsMobile } from '@/hooks/use-is-mobile';
import { useScrolled } from '@/hooks/use-scrolled';
import { useMe, useLogout, type SignInResponse } from '@/components/auth/hooks/use-login';
import { HEADER_GLASS_AFTER } from '../constants/dashboard-header-constants';
import { DashboardHeaderDesktop } from './dashboard-header-desktop';
import { DashboardHeaderMobile } from './dashboard-header-mobile';
import { Outlet } from 'react-router';

export interface DashboardHeaderProps {
  user: SignInResponse;
  scrolled: boolean;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export const DashboardHeader = () => {
  const isMobile = useIsMobile();
  const scrolled = useScrolled(HEADER_GLASS_AFTER);
  const { data: user } = useMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // RequireAuth only renders the dashboard once the user is loaded.
  if (!user) return null;

  const headerProps: DashboardHeaderProps = { user, scrolled, onLogout: () => logout(), isLoggingOut };

  return (
    <>
      {isMobile ? <DashboardHeaderMobile {...headerProps} /> : <DashboardHeaderDesktop {...headerProps} />}
      {/* Holds the fixed bar's place, so pages start below it. Same heights as the bars. */}
      <div aria-hidden='true' className={`bg-[#FBFAF7] ${isMobile ? 'h-14' : 'h-16'}`} />
      <Outlet />
    </>
  );
};
