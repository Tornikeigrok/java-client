import { useEffect, useState, useSyncExternalStore } from 'react';
import { MOBILE_BREAKPOINT } from '@/constants/breakpoints';

export function useIsMobile(breakPoint: number = MOBILE_BREAKPOINT) {
  const query = `(max-width: ${breakPoint - 1}px)`;

  const [isMobile, setIsMobile] = useState(() => window.matchMedia(query).matches);

  // When the screen width changes, listen to it
  useEffect(() => {
    const mql = window.matchMedia(query);

    const onChange = () => setIsMobile(mql.matches);

    mql.addEventListener('change', onChange);
    onChange();

    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return isMobile;
}
