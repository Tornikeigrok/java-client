import { act, render, renderHook } from '@testing-library/react';
import { GlideHighlight, slotOf, useGlideHighlight } from '@/ui/glide-highlight';

// jsdom has no layout, so give an element the offsets a browser would measure.
const placed = (left: number, width: number) => {
    const el = document.createElement('a');
    Object.defineProperty(el, 'offsetLeft', { value: left });
    Object.defineProperty(el, 'offsetWidth', { value: width });
    return el;
};

describe('slotOf', () => {
    it('reads an element’s position inside its nav', () => {
        expect(slotOf(placed(40, 96))).toEqual({ left: 40, width: 96 });
    });
});

describe('useGlideHighlight', () => {
    it('starts hidden with no position', () => {
        const { result } = renderHook(() => useGlideHighlight());
        expect(result.current.visible).toBe(false);
        expect(result.current.slot).toBeNull();
    });

    it('moves to and shows on the hovered item', () => {
        const { result } = renderHook(() => useGlideHighlight());
        act(() => result.current.show({ currentTarget: placed(40, 96) }));
        expect(result.current.visible).toBe(true);
        expect(result.current.slot).toEqual({ left: 40, width: 96 });
    });

    it('follows the pointer from item to item', () => {
        const { result } = renderHook(() => useGlideHighlight());
        act(() => result.current.show({ currentTarget: placed(0, 80) }));
        act(() => result.current.show({ currentTarget: placed(120, 64) }));
        expect(result.current.slot).toEqual({ left: 120, width: 64 });
    });

    // Regression guard: hiding must keep the last position, so the next hover glides in from there instead of from 0.
    it('keeps its last position when hidden', () => {
        const { result } = renderHook(() => useGlideHighlight());
        act(() => result.current.show({ currentTarget: placed(40, 96) }));
        act(() => result.current.hide());
        expect(result.current.visible).toBe(false);
        expect(result.current.slot).toEqual({ left: 40, width: 96 });
    });
});

describe('GlideHighlight', () => {
    const pill = (slot: { left: number; width: number } | null, visible: boolean) =>
        render(<GlideHighlight slot={slot} visible={visible} />).container.firstElementChild as HTMLElement;

    it('sits at the slot’s position and width', () => {
        const el = pill({ left: 40, width: 96 }, true);
        expect(el).toHaveStyle({ width: '96px', transform: 'translateX(40px)' });
        expect(el).toHaveClass('opacity-100');
    });

    it('is collapsed at the start before any hover', () => {
        const el = pill(null, false);
        expect(el).toHaveStyle({ width: '0px', transform: 'translateX(0px)' });
        expect(el).toHaveClass('opacity-0');
    });

    it('is decorative', () => {
        expect(pill(null, false)).toHaveAttribute('aria-hidden', 'true');
    });
});
