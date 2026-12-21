import { useSyncExternalStore } from "react";

// True once the page is scrolled past `threshold` px. Boolean snapshot, so it only re-renders when it flips.
export function useScrolled(threshold: number) {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('scroll', onChange, { passive: true });
      return () => window.removeEventListener('scroll', onChange);
    },
    () => window.scrollY > threshold,
  );
}
