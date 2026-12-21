import { renderHook } from '@testing-library/react';
import { useHideOnScroll } from '@/hooks/use-hide-on-scroll';
import { scrollToY } from '../utils/scroll';

const OFFSET = 120;

describe('useHideOnScroll', () => {
    it('starts visible', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));
        expect(result.current).toBe(false);
    });

    it('stays visible while scrolling down within the offset', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));

        scrollToY(60);
        scrollToY(OFFSET);

        expect(result.current).toBe(false);
    });

    it('hides when scrolling down past the offset', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));

        scrollToY(OFFSET + 80);

        expect(result.current).toBe(true);
    });

    it('shows again as soon as the user scrolls up, even far down the page', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));

        scrollToY(2000);
        expect(result.current).toBe(true);

        scrollToY(1980);
        expect(result.current).toBe(false);
    });

    it('ignores movements smaller than 8px, so trackpad jitter does not flicker it', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));

        scrollToY(500);
        expect(result.current).toBe(true);

        scrollToY(495);
        expect(result.current).toBe(true);
    });

    it('measures small movements from the last real one, so slow scrolling still counts', () => {
        const { result } = renderHook(() => useHideOnScroll(OFFSET));

        scrollToY(500);
        scrollToY(495); // ignored: 5px from 500
        scrollToY(490); // 10px from 500 shows it, even though each step was only 5px

        expect(result.current).toBe(false);
    });

    it('stops listening on unmount', () => {
        const remove = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => useHideOnScroll(OFFSET));

        unmount();

        expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
        remove.mockRestore();
    });
});
