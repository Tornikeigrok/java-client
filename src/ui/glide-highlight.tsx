import { useState } from 'react';

// Where a nav item sits inside its (relatively positioned) nav.
export type Slot = { left: number; width: number };
export const slotOf = (el: HTMLElement): Slot => ({ left: el.offsetLeft, width: el.offsetWidth });

/**
 * Soft pill that glides to the hovered/focused nav item and fades out on leave. Wire `show` to each item's
 * onMouseEnter/onFocus, `hide` to the nav's onMouseLeave and each item's onBlur, and render <GlideHighlight> first in the nav.
 */
export function useGlideHighlight() {
  const [slot, setSlot] = useState<Slot | null>(null);
  const [visible, setVisible] = useState(false);
  return {
    slot,
    visible,
    show: (e: { currentTarget: HTMLElement }) => {
      setSlot(slotOf(e.currentTarget));
      setVisible(true);
    },
    hide: () => setVisible(false),
  };
}

// Keeps its last position while hidden, so the next hover glides in from there. Plain CSS transitions.
export function GlideHighlight({ slot, visible }: { slot: Slot | null; visible: boolean }) {
  return (
    <span
      aria-hidden='true'
      className={`absolute inset-y-0 left-0 rounded-full bg-[#1C1A17]/[0.05] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ width: slot?.width ?? 0, transform: `translateX(${slot?.left ?? 0}px)` }}
    />
  );
}
