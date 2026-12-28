import '@testing-library/jest-dom/vitest';   // adds toBeInTheDocument() etc.
import { toast } from 'sonner';
import { installMatchMedia, resetViewport } from './tests/utils/viewport';
import { resetScroll } from './tests/utils/scroll';

// jsdom has no matchMedia; useIsMobile needs it. Default: desktop. Tests flip it with setMobile().
installMatchMedia();
afterEach(() => {
  resetViewport();
  resetScroll();
  sessionStorage.clear();
  // Sonner keeps toasts outside React and shows the open ones again in the next <Toaster />.
  toast.dismiss();
});

// jsdom has no IntersectionObserver; motion's whileInView/useInView need it.
class IntersectionObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
globalThis.IntersectionObserver = IntersectionObserverMock as unknown as typeof IntersectionObserver;
globalThis.ResizeObserver = IntersectionObserverMock as unknown as typeof ResizeObserver;

// jsdom has no CSS.escape; React's <ViewTransition> needs it to name what it animates. The names in use need no escaping.
globalThis.CSS ??= { escape: (value: string) => value } as typeof CSS;

HTMLCanvasElement.prototype.getContext = () => null;
