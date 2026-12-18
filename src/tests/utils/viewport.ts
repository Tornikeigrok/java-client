// Fake matchMedia that tests can flip between mobile and desktop.
// ponytail: every query gets the same answer; fine while the app only asks one (MOBILE_BREAKPOINT).
let mobile = false;
const listeners = new Set<() => void>();
export const queries: string[] = [];

export function installMatchMedia() {
  window.matchMedia = (query: string) => {
    queries.push(query);
    return {
      get matches() { return mobile; },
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
export function setMobile(value: boolean) {
  mobile = value;
  listeners.forEach((cb) => cb());
}

export function resetViewport() {
  mobile = false;
  queries.length = 0;
}
