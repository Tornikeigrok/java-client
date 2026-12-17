import { useSyncExternalStore } from "react";
import { MOBILE_BREAKPOINT } from "@/constants/breakpoints";

export function useIsMobile(breakpoints: number = MOBILE_BREAKPOINT) {
  const query = `(max-width: ${breakpoints - 1}px)`;
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
  )
}
