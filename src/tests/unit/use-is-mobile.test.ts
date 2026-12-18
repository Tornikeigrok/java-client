import { act, renderHook } from '@testing-library/react';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { MOBILE_BREAKPOINT } from '@/constants/breakpoints';
import { queries, setMobile } from '../utils/viewport';

describe('useIsMobile', () => {
    it('asks for widths below the breakpoint', () => {
        renderHook(() => useIsMobile());
        // Off-by-one guard: at exactly 1024px the desktop layout must render, so the query stops at 1023.
        expect(queries).toContain(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    });

    it('accepts a custom breakpoint', () => {
        renderHook(() => useIsMobile(640));
        expect(queries).toContain('(max-width: 639px)');
    });

    it('returns false on desktop and true on mobile', () => {
        const { result } = renderHook(() => useIsMobile());
        expect(result.current).toBe(false);

        act(() => setMobile(true));
        expect(result.current).toBe(true);
    });

    it('updates when the viewport crosses back', () => {
        setMobile(true);
        const { result } = renderHook(() => useIsMobile());
        expect(result.current).toBe(true);

        act(() => setMobile(false));
        expect(result.current).toBe(false);
    });
});
