import { renderHook } from '@testing-library/react';
import { useScrolled } from '@/hooks/use-scrolled';
import { scrollToY } from '../utils/scroll';

describe('useScrolled', () => {
    it('is false at the top of the page', () => {
        const { result } = renderHook(() => useScrolled(8));
        expect(result.current).toBe(false);
    });

    it('turns true only once scrolled strictly past the threshold', () => {
        const { result } = renderHook(() => useScrolled(8));

        scrollToY(8);
        expect(result.current).toBe(false);

        scrollToY(9);
        expect(result.current).toBe(true);
    });

    it('turns false again when scrolled back to the top', () => {
        const { result } = renderHook(() => useScrolled(8));

        scrollToY(400);
        expect(result.current).toBe(true);

        scrollToY(0);
        expect(result.current).toBe(false);
    });

    it('reads the position on mount, so a page restored mid-scroll starts scrolled', () => {
        scrollToY(300);
        const { result } = renderHook(() => useScrolled(8));
        expect(result.current).toBe(true);
    });

    it('stops listening on unmount', () => {
        const remove = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => useScrolled(8));

        unmount();

        expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
        remove.mockRestore();
    });
});
