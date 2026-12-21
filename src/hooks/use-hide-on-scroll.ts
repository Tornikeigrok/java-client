import { useEffect, useState } from "react";

// Smaller scroll movements are ignored, so trackpad jitter doesn't flicker the header.
const SCROLL_DELTA = 8;

// True while scrolling down past `offset` px, false as soon as the user scrolls back up.
export function useHideOnScroll(offset: number) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < SCROLL_DELTA) return;
      setHidden(y > lastY && y > offset);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);

  return hidden;
}
