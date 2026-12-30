import { MOBILE_BREAKPOINT } from '@/constants/breakpoints';

// Fake matchMedia that tests can set to any width. Queries without a max-width (reduced motion) match on mobile.
export const PHONE_WIDTH = 390;
export const TABLET_WIDTH = 800;
const DESKTOP_WIDTH = 1440;
let width = DESKTOP_WIDTH;
const listeners = new Set<() => void>();
export const queries: string[] = [];

const matches = (query: string) => {
  const max = query.match(/max-width: (\d+)px/);
  return max ? width <= Number(max[1]) : width < MOBILE_BREAKPOINT;
};

export function installMatchMedia() {
  window.matchMedia = (query: string) => {
    queries.push(query);
    return {
      get matches() { return matches(query); },
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: () => void) => listeners.add(cb),
      removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList;
  };
}

// Switch viewport and notify subscribers, like a real resize across the breakpoint.
// Wrap in act() when something is already rendered.
export function setWidth(value: number) {
  width = value;
  listeners.forEach((cb) => cb());
}

export const setMobile = (value: boolean) => setWidth(value ? PHONE_WIDTH : DESKTOP_WIDTH);

export function resetViewport() {
  width = DESKTOP_WIDTH;
  queries.length = 0;
}
