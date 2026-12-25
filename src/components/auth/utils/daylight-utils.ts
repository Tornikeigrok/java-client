import type { Daylight } from '../constants/auth-constants';

// The last entry that has started by this hour. Before the day's first one, it is still last night.
export const daylightAt = (hour: number, daylight: Daylight[]) => daylight.filter(({ from }) => hour >= from).at(-1) ?? daylight[daylight.length - 1];

// One olive branch, growing right from the middle of the box's left edge: a curved stem with leaves on alternate sides.
export const BRANCH_VIEWBOX = '0 0 500 300';
const [START, BEND, END] = [[0, 150], [170, 85], [440, 165]];
const LEAF_COUNT = 17;

export const BRANCH_STEM = `M${START} Q${BEND} ${END}`;

export const BRANCH_LEAVES = Array.from({ length: LEAF_COUNT }, (_, i) => {
  const t = 0.12 + (0.88 * i) / (LEAF_COUNT - 1);
  const [x, y] = [0, 1].map((axis) => (1 - t) ** 2 * START[axis] + 2 * t * (1 - t) * BEND[axis] + t ** 2 * END[axis]);
  const [dx, dy] = [0, 1].map((axis) => (1 - t) * (BEND[axis] - START[axis]) + t * (END[axis] - BEND[axis]));
  // The last leaf ends the branch, straight ahead; the others open to either side, less so towards the tip.
  const side = i === LEAF_COUNT - 1 ? 0 : i % 2 ? 1 : -1;
  const angle = Math.atan2(dy, dx) + side * (0.95 - 0.35 * t + 0.12 * Math.sin(i * 2.4));
  const length = 105 - 45 * t + 10 * Math.sin(i * 1.7);
  // A point of the leaf, from its own axes (along, across, as shares of its length) to the box.
  const at = (along: number, across: number) =>
    `${(x + length * (along * Math.cos(angle) - across * Math.sin(angle))).toFixed(1)} ${(y + length * (along * Math.sin(angle) + across * Math.cos(angle))).toFixed(1)}`;
  return `M${at(0, 0)} C${at(0.3, -0.17)} ${at(0.7, -0.15)} ${at(1, 0)} C${at(0.7, 0.13)} ${at(0.3, 0.16)} ${at(0, 0)}Z`;
}).join('');
