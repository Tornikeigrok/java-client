import { LINE_FIELD } from '@/components/auth/constants/auth-constants';
import { startLineField } from '@/components/auth/utils/line-field';

type Point = [x: number, y: number];

const SIZE = { width: 440, height: 320 };
const FRAME_MS = 50;
const SETTLED_MS = LINE_FIELD.holdMs + LINE_FIELD.waveMs + 6000;

let now: number;
let frames: Map<number, FrameRequestCallback>;
let lines: { from: Point; to: Point }[];
let resize: () => void;
let disconnect: ReturnType<typeof vi.fn>;
let size: { width: number; height: number };
let canvas: HTMLCanvasElement;
let host: HTMLElement;
let stop: (() => void) | undefined;

const run = (ms: number) => {
    for (let elapsed = 0; elapsed < ms; elapsed += FRAME_MS) {
        now += FRAME_MS;
        const due = [...frames.values()];
        frames.clear();
        due.forEach((callback) => callback(now));
    }
};

const crooked = () => lines.filter(({ from, to }) => from[0] !== to[0]);
const movePointer = (clientX: number, clientY: number) => host.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
const leave = () => host.dispatchEvent(new MouseEvent('pointerleave'));

const start = () => {
    stop = startLineField(canvas, host);
    resize();
};

beforeEach(() => {
    now = 1000;
    frames = new Map();
    lines = [];
    size = { ...SIZE };
    disconnect = vi.fn();
    let nextFrame = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        nextFrame += 1;
        frames.set(nextFrame, callback);
        return nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) { resize = callback; }
        observe() {}
        disconnect = disconnect;
    });

    let from: Point = [0, 0];
    const pen = {
        setTransform: vi.fn(),
        clearRect: () => { lines = []; },
        beginPath: vi.fn(),
        moveTo: (x: number, y: number) => { from = [x, y]; },
        lineTo: (x: number, y: number) => { lines.push({ from, to: [x, y] }); },
        stroke: vi.fn(),
    };

    host = document.createElement('aside');
    canvas = document.createElement('canvas');
    host.append(canvas);
    vi.spyOn(canvas, 'getContext').mockReturnValue(pen as never);
    Object.defineProperties(canvas, {
        clientWidth: { get: () => size.width },
        clientHeight: { get: () => size.height },
    });
});

afterEach(() => {
    stop?.();
    stop = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('startLineField: on load', () => {
    it('starts scattered', () => {
        start();
        expect(crooked().length).toBeGreaterThan(0);
    });

    it('tidies into straight, evenly spaced lines, then stops animating', () => {
        start();
        run(SETTLED_MS);

        expect(crooked()).toEqual([]);
        const columns = [...new Set(lines.map(({ from }) => from[0]))];
        expect(columns).toEqual(Array.from({ length: SIZE.width / LINE_FIELD.gap }, (_, i) => LINE_FIELD.gap * (i + 0.5)));
        expect(frames.size).toBe(0);
    });

    it('stays tidy when the panel is resized', () => {
        start();
        run(SETTLED_MS);

        size.width = SIZE.width * 2;
        resize();

        expect(crooked()).toEqual([]);
        expect(Math.max(...lines.map(({ from }) => from[0]))).toBeGreaterThan(SIZE.width);
    });

    it('waits while the panel is hidden, as on phones, and plays once it is shown', () => {
        size = { width: 0, height: 0 };
        start();
        expect(lines).toEqual([]);
        expect(frames.size).toBe(0);

        size = { ...SIZE };
        resize();
        expect(crooked().length).toBeGreaterThan(0);
        expect(frames.size).toBe(1);
    });
});

describe('startLineField: cursor', () => {
    beforeEach(() => {
        start();
        run(SETTLED_MS);
    });

    it('knocks only nearby lines loose', () => {
        movePointer(20, 20);
        run(1000);

        const loose = crooked();
        expect(loose.length).toBeGreaterThan(0);
        expect(loose.length).toBeLessThan(lines.length);
        for (const { from, to } of loose) {
            const distance = Math.hypot((from[0] + to[0]) / 2 - 20, (from[1] + to[1]) / 2 - 20);
            expect(distance).toBeLessThan(LINE_FIELD.radius + LINE_FIELD.push);
        }
    });

    it('straightens them again once the cursor leaves', () => {
        movePointer(20, 20);
        run(1000);
        leave();
        run(SETTLED_MS);

        expect(crooked()).toEqual([]);
        expect(frames.size).toBe(0);
    });
});

describe('startLineField: reduced motion', () => {
    it('draws tidy lines at once and never animates', () => {
        const matchMedia = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
        start();
        movePointer(20, 20);

        expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
        expect(lines.length).toBeGreaterThan(0);
        expect(crooked()).toEqual([]);
        expect(frames.size).toBe(0);
    });
});

describe('startLineField: clean-up', () => {
    it('stops animating, observing and following the cursor', () => {
        start();
        expect(frames.size).toBe(1);

        stop?.();
        expect(frames.size).toBe(0);
        expect(disconnect).toHaveBeenCalledTimes(1);

        movePointer(20, 20);
        expect(frames.size).toBe(0);
    });

    it('does nothing when the browser cannot draw', () => {
        vi.mocked(canvas.getContext).mockReturnValue(null);
        expect(startLineField(canvas, host)).toBeUndefined();
    });
});
