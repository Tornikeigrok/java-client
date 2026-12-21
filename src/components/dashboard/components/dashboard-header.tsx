import { useIsMobile } from '@/hooks/use-is-mobile';
import { useScrolled } from '@/hooks/use-scrolled';
import { useHideOnScroll } from '@/hooks/use-hide-on-scroll';
import { useMe, useLogout, type SignInResponse } from '@/components/auth/hooks/use-login';
import { SERIF_FONT_URL } from '@/components/landing/constants/landing-header-constants';
import { HEADER_GLASS_AFTER, HEADER_HIDE_AFTER } from '../constants/dashboard-header-constants';
import { DashboardHeaderDesktop } from './dashboard-header-desktop';
import { DashboardHeaderMobile } from './dashboard-header-mobile';

export interface DashboardHeaderProps {
  user: SignInResponse;
  scrolled: boolean;
  hidden: boolean;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export const DashboardHeader = () => {
  const isMobile = useIsMobile();
  const scrolled = useScrolled(HEADER_GLASS_AFTER);
  const hidden = useHideOnScroll(HEADER_HIDE_AFTER);
  const { data: user } = useMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // RequireAuth only renders the dashboard once the user is loaded.
  if (!user) return null;

  const headerProps: DashboardHeaderProps = { user, scrolled, hidden, onLogout: () => logout(), isLoggingOut };

  return (
    <>
      <link rel='stylesheet' href={SERIF_FONT_URL} precedence='default' />
      {isMobile ? <DashboardHeaderMobile {...headerProps} /> : <DashboardHeaderDesktop {...headerProps} />}
    </>
  );
};
