import { act } from '@testing-library/react';

// jsdom never scrolls on its own: set scrollY and fire the event a real scroll would.
export function scrollToY(y: number) {
    act(() => {
        Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
        window.dispatchEvent(new Event('scroll'));
    });
}

export function resetScroll() {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
}
