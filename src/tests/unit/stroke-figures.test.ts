import { FIGURES, LAST_DOOR } from '@/components/landing/utils/stroke-figures';

const FLOOR_SLOPE = LAST_DOOR.below / LAST_DOOR.side;

describe('doorway figure', () => {
    const { main, accent } = FIGURES.doorway();
    const lines = [...main, ...accent].flatMap((part) => part.lines);
    const frames = lines.filter((line) => line.length === 4);

    it('ends every door leg exactly on the edge of the floor', () => {
        expect(frames.length).toBeGreaterThan(0);
        for (const frame of frames) {
            for (const [x, y] of [frame[0], frame[3]]) {
                expect(y - LAST_DOOR.y).toBeCloseTo(Math.abs(x - LAST_DOOR.x) * FLOOR_SLOPE, 6);
            }
        }
    });

    it('runs every floorboard up to the sill of the last door', () => {
        const boards = lines.filter((line) => line.length === 2);

        expect(boards.length).toBeGreaterThan(0);
        for (const [, [x, y]] of boards) {
            expect(y).toBeCloseTo(LAST_DOOR.y + LAST_DOOR.below, 6);
            expect(Math.abs(x - LAST_DOOR.x)).toBeLessThanOrEqual(LAST_DOOR.side + 1e-6);
        }
    });
});
