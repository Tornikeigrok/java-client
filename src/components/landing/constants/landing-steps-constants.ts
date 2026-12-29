export type ThreadShape = {
  length: number;
  height: number;
  ends: [number, number];
  tangle: { along: [number, number]; across: number; radius: [number, number]; turns: number };
  restsAt: number;
};

export const THREAD_WIDE: ThreadShape = {
  length: 1440,
  height: 420,
  ends: [-0.02, 1.02],
  tangle: { along: [250, 400], across: 210, radius: [190, 185], turns: 15 },
  restsAt: 330,
};

export const THREAD_TALL: ThreadShape = {
  length: 900,
  height: 104,
  ends: [-0.02, 1],
  tangle: { along: [110, 190], across: 52, radius: [62, 44], turns: 12 },
  restsAt: 52,
};

export const STEP_REACH = [0.06, 0.45, 0.75];
