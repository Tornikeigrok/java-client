import { DOORS, PHRASES, WALK } from '@/components/landing/constants/landing-phrases-constants';
import { TIMELINE_SCREENS } from '@/components/landing/utils/phrase-timeline';
import { startStrokeField } from '@/components/landing/utils/stroke-field';

type Point = [x: number, y: number];
type Rect = [x: number, y: number, width: number, height: number];

const SIZE = { width: 1280, height: 800 };
const FIGURE_NAMES = PHRASES.map(({ figure }) => figure);

let resize: () => void;
let fills: { style: unknown; path: Point[] }[];
let rects: { style: unknown; rect: Rect }[];
let floorLight: unknown;
let canvas: HTMLCanvasElement;
let host: HTMLElement;
let stop: (() => void) | undefined;

const drawAt = (progress: number) => {
    stop?.();
    fills = [];
    rects = [];
    stop = startStrokeField(canvas, host, FIGURE_NAMES, () => progress);
    resize();
};

const walkTo = (walk: number) => drawAt((TIMELINE_SCREENS - WALK.overlapScreens - WALK.screens * (1 - walk)) / TIMELINE_SCREENS);

const doors = () => fills.filter(({ style }) => style === DOORS.color).map(({ path }) => path);
const gap = () => {
    const [left, right] = doors();
    return right[1][0] - left[1][0];
};
const doorway = () => {
    const [left, right] = doors();
    return right[0][0] - left[0][0];
};

beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) { resize = callback; }
        observe() {}
        disconnect() {}
    });

    let path: Point[] = [];
    floorLight = { addColorStop: vi.fn() };
    const pen = {
        fillStyle: '' as unknown,
        setTransform: vi.fn(),
        clearRect: vi.fn(),
        save: vi.fn(),
        restore: vi.fn(),
        rect: vi.fn(),
        clip: vi.fn(),
        arc: vi.fn(),
        stroke: vi.fn(),
        closePath: vi.fn(),
        createRadialGradient: () => ({ addColorStop: vi.fn() }),
        createLinearGradient: () => floorLight,
        beginPath: () => { path = []; },
        moveTo: (x: number, y: number) => { path.push([x, y]); },
        lineTo: (x: number, y: number) => { path.push([x, y]); },
        fill: () => { fills.push({ style: pen.fillStyle, path }); },
        fillRect: (...rect: Rect) => { rects.push({ style: pen.fillStyle, rect }); },
    };

    host = document.createElement('div');
    canvas = document.createElement('canvas');
    host.append(canvas);
    vi.spyOn(canvas, 'getContext').mockReturnValue(pen as never);
    Object.defineProperties(canvas, {
        clientWidth: { get: () => SIZE.width },
        clientHeight: { get: () => SIZE.height },
    });
});

afterEach(() => {
    stop?.();
    stop = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe('startStrokeField: the doors in the last scene', () => {
    it('are only there in the last scene', () => {
        drawAt(0);
        expect(doors()).toEqual([]);

        walkTo(0);
        expect(doors()).toHaveLength(2);
    });

    it('stand ajar before the walk, letting some light through', () => {
        walkTo(0);

        expect(gap()).toBeGreaterThan(0);
        expect(gap()).toBeLessThan(doorway() / 2);
    });

    it('open wider the further you walk', () => {
        const openings = [0, 0.4, 0.55, 0.7].map((walk) => {
            walkTo(walk);
            return gap() / doorway();
        });

        for (let i = 1; i < openings.length; i++) expect(openings[i]).toBeGreaterThan(openings[i - 1]);
    });

    it('are out of the way by the time you arrive, and the light fills the panel', () => {
        drawAt(1);

        expect(doors()).toEqual([]);
        const [x, y, width, height] = rects.find(({ style }) => style === WALK.light)!.rect;
        expect(x).toBeLessThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(0);
        expect(x + width).toBeGreaterThanOrEqual(SIZE.width);
        expect(y + height).toBeGreaterThanOrEqual(SIZE.height);
        expect(host).toHaveAttribute('data-through');
    });

    it.each([0, 0.55])('let light onto the floor only as wide as the gap, at %s of the walk', (walk) => {
        walkTo(walk);

        const [left, right, nearRight, nearLeft] = fills.find(({ style }) => style === floorLight)!.path;
        expect(right[0] - left[0]).toBeCloseTo(gap(), 3);
        expect(nearRight[0] - nearLeft[0]).toBeGreaterThan(right[0] - left[0]);
        expect(nearRight[1]).toBeGreaterThan(right[1]);
    });

    it('stay ajar when reduced motion is on', () => {
        walkTo(0);
        const ajar = gap();

        vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
        walkTo(0.7);
        expect(gap()).toBeCloseTo(ajar, 3);
    });
});
