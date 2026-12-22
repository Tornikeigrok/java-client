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
