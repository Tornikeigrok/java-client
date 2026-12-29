import type { ThreadShape } from '../constants/landing-steps-constants';

type Point = { along: number; across: number };

const SAMPLES = 900;
const LENGTH_WEIGHT = 0.4;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (from: number, to: number, s: number) => {
  const t = clamp((s - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function buildThread({ length, ends, tangle, restsAt }: ThreadShape) {
  const start = ends[0] * length;
  const end = ends[1] * length;
  const [enter, leave] = tangle.along;

  const points: Point[] = [];
  const drift: number[] = [];
  const inked = [0];

  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES;
    const exit = clamp((s - 0.42) / 0.58);
    const centre = start + (enter - start) * smooth(0, 0.12, s) + (leave - enter) * smooth(0.06, 0.56, s) + (end - leave) * exit * exit * (2 - exit);
    const angle = 2 * Math.PI * tangle.turns * s;
    const tilt = angle * 0.23;
    const spread = smooth(0, 0.14, s) * (1 - smooth(0.3, 0.8, s)) * (0.78 + 0.22 * Math.sin(angle * 0.37 + 1));
    const x = Math.cos(angle);
    const y = 0.62 * Math.sin(angle);

    drift.push(centre);
    points.push({
      along: centre + tangle.radius[0] * spread * (x * Math.cos(tilt) - y * Math.sin(tilt)),
      across: mix(tangle.across, restsAt, smooth(0.35, 0.75, s)) + tangle.radius[1] * spread * (x * Math.sin(tilt) + y * Math.cos(tilt)),
    });
    if (i > 0) inked.push(inked[i - 1] + Math.hypot(points[i].along - points[i - 1].along, points[i].across - points[i - 1].across));
  }

  const total = inked[SAMPLES];
  const reachedAt = inked.map((ink, i) => (LENGTH_WEIGHT * ink) / total + ((1 - LENGTH_WEIGHT) * (drift[i] - start)) / (drift[SAMPLES] - start));

  const at = (progress: number) => {
    let low = 1;
    let i = SAMPLES;
    while (low < i) {
      const middle = (low + i) >> 1;
      if (reachedAt[middle] >= progress) i = middle;
      else low = middle + 1;
    }
    const t = clamp((progress - reachedAt[i - 1]) / (reachedAt[i] - reachedAt[i - 1]));
    return {
      along: mix(points[i - 1].along, points[i].along, t),
      across: mix(points[i - 1].across, points[i].across, t),
      drawn: mix(inked[i - 1], inked[i], t) / total,
    };
  };

  return { points, at };
}
