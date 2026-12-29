import { sortLetters } from '@/components/landing/utils/sort-letters';
import { setMobile } from '../utils/viewport';

type Played = { element: Element; frames: Keyframe[]; cancel: ReturnType<typeof vi.fn> };

const SLOT_WIDTH = 10;
let played: Played[];

const makeWord = (text: string, type = 'sans') => {
    const word = document.createElement('span');
    word.dataset.type = type;
    [...text].forEach((letter, i) => {
        const slot = document.createElement('span');
        const glyph = document.createElement('span');
        glyph.textContent = letter;
        slot.append(glyph);
        slot.getBoundingClientRect = () => ({ left: i * SLOT_WIDTH }) as DOMRect;
        word.append(slot);
    });
    return word;
};

const slotOf = (word: HTMLElement, i: number) => word.children[i];
const glyphOf = (word: HTMLElement, i: number) => word.children[i].firstElementChild!;
const framesOf = (element: Element) => played.filter((p) => p.element === element).flatMap((p) => p.frames);
const startOf = (word: HTMLElement, i: number) => framesOf(slotOf(word, i)).find((frame) => frame.translate)?.translate;
const liftOf = (word: HTMLElement, i: number) => parseFloat(String(framesOf(slotOf(word, i)).find((frame) => frame.offset)?.transform).replace('translateY(', ''));

beforeEach(() => {
    played = [];
    HTMLElement.prototype.animate = function (this: HTMLElement, frames: Keyframe[]) {
        const cancel = vi.fn();
        played.push({ element: this, frames, cancel });
        return { cancel } as unknown as Animation;
    } as typeof HTMLElement.prototype.animate;
});

afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

describe('sortLetters', () => {
    it('glides shared letters from their old place to their new one', () => {
        const from = makeWord('Closet');
        const to = makeWord('Bathroom');
        sortLetters(from, to);

        expect(startOf(to, 2)).toBe(`${(5 - 2) * SLOT_WIDTH}px 0`);
        expect(startOf(to, 5)).toBe(`${(2 - 5) * SLOT_WIDTH}px 0`);
    });

    it('sends letters that swap sides past each other, one above and one below', () => {
        const from = makeWord('ot');
        const to = makeWord('to');
        sortLetters(from, to);

        expect(liftOf(to, 0) * liftOf(to, 1)).toBeLessThan(0);
    });

    it('uses each old letter once, so a second copy rises in instead', () => {
        const from = makeWord('Closet');
        const to = makeWord('Bathroom');
        sortLetters(from, to);

        expect(startOf(to, 6)).toBeUndefined();
        expect(framesOf(glyphOf(to, 6))[0].transform).toBe('translateY(110%)');
    });

    it('slides out the letters that are not needed, visibly', () => {
        const from = makeWord('Closet');
        sortLetters(from, makeWord('Bathroom'));

        for (const i of [0, 1, 3, 4]) {
            const frames = framesOf(glyphOf(from, i));
            expect(frames.at(-1)?.transform).toBe('translateY(-110%)');
            expect(frames.every((frame) => frame.opacity === 1)).toBe(true);
        }
        for (const i of [2, 5]) expect(framesOf(glyphOf(from, i))).toEqual([]);
    });

    it('never glides a letter between two typefaces', () => {
        const from = makeWord('Living');
        const to = makeWord('Anywhere', 'serif');
        sortLetters(from, to);

        for (let i = 0; i < to.children.length; i++) {
            expect(startOf(to, i)).toBeUndefined();
            expect(framesOf(glyphOf(to, i))).not.toEqual([]);
        }
    });

    it('cancels everything on clean-up, so quick changes never pile up', () => {
        const stop = sortLetters(makeWord('Closet'), makeWord('Bathroom'));
        expect(played.length).toBeGreaterThan(0);

        stop?.();
        for (const { cancel } of played) expect(cancel).toHaveBeenCalledTimes(1);
    });

    it('does nothing for people who prefer reduced motion', () => {
        setMobile(true);
        expect(sortLetters(makeWord('Closet'), makeWord('Bathroom'))).toBeUndefined();
        expect(played).toEqual([]);
    });

    it('does nothing when the browser cannot animate', () => {
        Reflect.deleteProperty(HTMLElement.prototype, 'animate');
        expect(sortLetters(makeWord('Closet'), makeWord('Bathroom'))).toBeUndefined();
    });
});
