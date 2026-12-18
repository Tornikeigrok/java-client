import '@testing-library/jest-dom/vitest';   // adds toBeInTheDocument() etc.

// jsdom has no matchMedia; useIsMobile needs it. Default: desktop.
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});
