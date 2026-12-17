import { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { LandingHeaderDesktop } from './landing-header-desktop';
import { LandingHeaderMobile } from './landing-header-mobile';
import { SCROLL_THRESHOLD, SERIF_FONT_URL } from './constants/landing-header-constants';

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

  return (
    <>
      {/* React 19 hoists this into <head>. */}
      <link rel='stylesheet' href={SERIF_FONT_URL} precedence='default' />
      {isMobile ? <LandingHeaderMobile {...headerProps} /> : <LandingHeaderDesktop {...headerProps} />}
    </>
  );
};
