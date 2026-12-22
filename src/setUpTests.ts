import '@testing-library/jest-dom/vitest';   // adds toBeInTheDocument() etc.
import { installMatchMedia, resetViewport } from './tests/utils/viewport';
import { resetScroll } from './tests/utils/scroll';

// jsdom has no matchMedia; useIsMobile needs it. Default: desktop. Tests flip it with setMobile().
installMatchMedia();
afterEach(() => {
  resetViewport();
  resetScroll();
  sessionStorage.clear();
});

// jsdom has no IntersectionObserver; motion's whileInView/useInView need it.
class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
globalThis.IntersectionObserver = IntersectionObserverMock as unknown as typeof IntersectionObserver;

// jsdom never loads stylesheets, and React 19 holds a commit until a <link rel="stylesheet" precedence> (and its preload) loads.
// Fire `load` like a browser would, or any route that renders the font link after a fetch stays on the spinner.
new MutationObserver((records) => {
  for (const { addedNodes } of records) {
    addedNodes.forEach((node) => {
      if (node instanceof HTMLLinkElement) queueMicrotask(() => node.dispatchEvent(new Event('load')));
    });
  }
}).observe(document, { childList: true, subtree: true });
