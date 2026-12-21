import { useIsMobile } from '@/hooks/use-is-mobile';
import { useScrolled } from '@/hooks/use-scrolled';
import { useMe, useLogout, type SignInResponse } from '@/components/auth/hooks/use-login';
import { SCROLL_THRESHOLD, SERIF_FONT_URL } from '@/components/landing/constants/landing-header-constants';
import { DashboardHeaderDesktop } from './dashboard-header-desktop';
import { DashboardHeaderMobile } from './dashboard-header-mobile';

export interface DashboardHeaderProps {
  user: SignInResponse;
  scrolled: boolean;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export const DashboardHeader = () => {
  const isMobile = useIsMobile();
  const scrolled = useScrolled(SCROLL_THRESHOLD);
  const { data: user } = useMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // RequireAuth only renders the dashboard once the user is loaded.
  if (!user) return null;

  const headerProps: DashboardHeaderProps = { user, scrolled, onLogout: () => logout(), isLoggingOut };

  return (
    <>
      <link rel='stylesheet' href={SERIF_FONT_URL} precedence='default' />
      {isMobile ? <DashboardHeaderMobile {...headerProps} /> : <DashboardHeaderDesktop {...headerProps} />}
    </>
  );
};
