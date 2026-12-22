import { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { LandingHeaderDesktop } from './landing-header-desktop';
import { LandingHeaderMobile } from './landing-header-mobile';
import { SCROLL_THRESHOLD } from './constants/landing-header-constants';

export interface LandingHeaderProps {
  scrolled: boolean;
}

export const LandingHeader = () => {
  const isMobile = useIsMobile();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerProps: LandingHeaderProps = { scrolled };

  return isMobile ? <LandingHeaderMobile {...headerProps} /> : <LandingHeaderDesktop {...headerProps} />;
};
