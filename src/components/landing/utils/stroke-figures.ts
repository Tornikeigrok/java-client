type Point = [x: number, y: number];
type Line = Point[];
type Part = { lines: Line[]; piece?: number; pour?: number };
type Figure = { main: Part[]; accent: Part[] };

export const FIGURE_SIZE = { width: 1.15, height: 1 };

const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const row = (y: number, from: number, to: number): Line => [[from, y], [to, y]];
const column = (x: number, from: number, to: number): Line => [[x, from], [x, to]];
const box = (x: number, y: number, width: number, height: number): Line => [[x, y], [x + width, y], [x + width, y + height], [x, y + height], [x, y]];
const arc = (x: number, y: number, radius: number, from = 0, to = 2 * Math.PI): Line => {
  const steps = radius < 0.03 ? 12 : 48;
  return range(steps + 1).map((i) => {
    const angle = from + ((to - from) * i) / steps;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  });
};

export const KEYHOLE = { x: 0.575, y: 0.315, radius: 0.036 };
export const KEY_PIECE = 1;

const keyhole = (margin: number): Line => {
  const { x, y, radius } = KEYHOLE;
  const base = y + 0.08 + margin;
  const half = 0.034 + margin;
  const curve = arc(x, y, radius + margin, Math.PI / 2 + 0.5, 2.5 * Math.PI - 0.5);
  return [...curve, [x + half, base], [x - half, base], curve[0]];
};

function key(): Figure {
  const { x } = KEYHOLE;
  const hooks = [0.115, 0.345, x, 0.805, 1.035];
  return {
    main: [
      {
        piece: KEY_PIECE,
        lines: [
          keyhole(0),
          keyhole(0.007),
          ...range(10).map((i) => arc(x, 0.33, 0.09 + i * 0.0115)),
          ...range(7).map((i) => column(x - 0.036 + i * 0.012, 0.535, 0.96)),
          ...range(9).map((i) => column(x + 0.048 + i * 0.012, 0.8, 0.85)),
          ...range(12).map((i) => column(x + 0.048 + i * 0.012, 0.89, 0.94)),
          row(0.535, x - 0.036, x + 0.036),
          row(0.96, x - 0.036, x + 0.036),
        ],
      },
    ],
    accent: [
      {
        lines: [
          ...range(5).map((i) => row(0.03 + i * 0.012, 0, FIGURE_SIZE.width)),
          ...hooks.flatMap((hook) => [column(hook, 0.078, 0.2), arc(hook - 0.022, 0.2, 0.022, 0, Math.PI)]),
        ],
      },
    ],
  };
}

const RAIL = 0.1;
const GARMENTS = 17;
const MIDDLE = Math.floor(GARMENTS / 2);
const BUNCHED = 0.02;
const garmentAt = (i: number) => 0.075 + i * 0.0625;

export const CLOTHES_GAP = { x: 0.565, y: 0.55, side: 0.355, above: 0.43, below: 0.42 };

const smooth = (t: number) => t * t * (3 - 2 * t);

export function partClothes(piece: number, progress: number) {
  const i = piece - 1;
  const toLeft = i < MIDDLE;
  const queue = toLeft ? i / MIDDLE : (GARMENTS - 1 - i) / MIDDLE;
  const t = Math.min(1, Math.max(0, progress * 1.4 - queue * 0.4));
  const end = toLeft ? 0.03 + i * BUNCHED : FIGURE_SIZE.width - 0.03 - (GARMENTS - 1 - i) * BUNCHED;
  return { shift: (end - garmentAt(i)) * smooth(t), sway: Math.sin(Math.PI * t) * (toLeft ? 0.12 : -0.12) };
}
export const PIECES = GARMENTS + 1;
export const HANGS_FROM = RAIL;

function closet(): Figure {
  const garments = range(GARMENTS).map((i): Part => {
    const x = garmentAt(i);
    const hem = 0.93 - 0.4 * Math.sqrt(i / (GARMENTS - 1));
    const half = 0.025;
    return {
      piece: i + 1,
      lines: [
        arc(x, RAIL - 0.004, 0.012, Math.PI, 2.4 * Math.PI),
        column(x, RAIL + 0.01, 0.145),
        [[x, 0.145], [x + half, 0.185], [x + half, hem], [x - half, hem], [x - half, 0.185], [x, 0.145]],
        ...[-0.0125, 0, 0.0125].map((fold) => column(x + fold, 0.2, hem - 0.015)),
      ],
    };
  });
  const accented = [2, 7, 12];
  return {
    main: [{ lines: [RAIL, RAIL + 0.008, 0.975, 0.99].map((y) => row(y, 0, FIGURE_SIZE.width)) }, ...garments.filter((_, i) => !accented.includes(i))],
    accent: accented.map((i) => garments[i]),
  };
}

export const SHELF_SPLIT = 0.575;

function pantry(): Figure {
  const width = 0.15;
  const height = 0.2;
  const levels = [0.75, 0.5, 0.85, 0.6, 0.35, 0.8, 0.45, 0.9, 0.65, 0.8, 0.55, 0.7, 0.6, 0.8, 0.4, 0.7, 0.9, 0.5];
  const jars = levels.map((level, i) => {
    const across = i % 6;
    const shelf = Math.floor(i / 6);
    const x = 0.02 + across * 0.192;
    const floor = 0.31 + shelf * 0.33;
    const layers = Math.round((height * level) / 0.013);
    const piece = across < 3 ? -1 : 1;
    return {
      glass: { piece, lines: [box(x, floor - height, width, height), box(x + 0.012, floor - height - 0.028, width - 0.024, 0.024)] },
      contents: range(layers).map((n): Part => ({
        piece,
        pour: (shelf + (across / 5) * 0.4 + (n / layers) * 0.6) / 3,
        lines: [row(floor - 0.01 - n * 0.013, x + 0.01, x + width - 0.01)],
      })),
    };
  });
  const boards = [0.31, 0.64, 0.97].flatMap((y) => [y + 0.004, y + 0.022]);
  const accented = [2, 7, 16];
  return {
    main: [
      { piece: -1, lines: boards.map((y) => row(y, 0, SHELF_SPLIT)) },
      { piece: 1, lines: boards.map((y) => row(y, SHELF_SPLIT, FIGURE_SIZE.width)) },
      ...jars.flatMap((jar, i) => (accented.includes(i) ? [jar.glass] : [jar.glass, ...jar.contents])),
    ],
    accent: accented.flatMap((i) => jars[i].contents),
  };
}

const DOORS = 13;
const INSET = 0.93;
const FAR = 0.8 ** (DOORS - 1);
export const LAST_DOOR = { x: 0.575, y: 0.6, side: 0.5 * FAR * INSET, above: 0.59 * FAR * INSET, below: 0.39 * FAR };

function doorway(): Figure {
  const { x, y: horizon } = LAST_DOOR;
  const frames = range(DOORS).map((i) => {
    const scale = 0.8 ** i;
    const half = 0.5 * scale;
    const top = horizon - 0.59 * scale;
    const floor = horizon + 0.39 * scale;
    const inset = INSET;
    return [
      [[x - half, floor], [x - half, top], [x + half, top], [x + half, floor]] as Line,
      [[x - half * inset, floor], [x - half * inset, horizon - 0.59 * scale * inset], [x + half * inset, horizon - 0.59 * scale * inset], [x + half * inset, floor]] as Line,
    ];
  });
  const boards = range(9).map((i): Line => {
    const spread = (i - 4) / 4;
    return [[x + spread * 0.5, horizon + 0.39], [x + spread * 0.5 * FAR, horizon + 0.39 * FAR]];
  });
  return { main: [{ lines: [...frames.slice(0, 7).flat(), ...boards] }], accent: [{ lines: frames.slice(7).flat() }] };
}

export const FIGURES = { key, closet, pantry, doorway };
export type FigureName = keyof typeof FIGURES;

export type Strokes = { x: Float32Array; y: Float32Array; angle: Float32Array; length: Float32Array; piece: Int8Array; pour: Float32Array };

export function cutIntoStrokes(figure: Part[], count: number): Strokes {
  const parts = figure.flatMap(({ lines, piece = 0, pour = -1 }) =>
    lines.flatMap((line) => line.slice(1).map((to, i) => ({ from: line[i], to, piece, pour, length: Math.hypot(to[0] - line[i][0], to[1] - line[i][1]) }))),
  );
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const spare = count - parts.length;
  const strokes: Strokes = {
    x: new Float32Array(count),
    y: new Float32Array(count),
    angle: new Float32Array(count),
    length: new Float32Array(count),
    piece: new Int8Array(count),
    pour: new Float32Array(count),
  };

  let next = 0;
  let passed = 0;
  let shared = 0;
  for (const { from, to, length, piece, pour } of parts) {
    passed += length;
    const share = Math.round((passed / total) * spare);
    const pieces = 1 + share - shared;
    shared = share;
    for (let i = 0; i < pieces; i++, next++) {
      const t = (i + 0.5) / pieces;
      strokes.x[next] = from[0] + (to[0] - from[0]) * t;
      strokes.y[next] = from[1] + (to[1] - from[1]) * t;
      strokes.angle[next] = Math.atan2(to[1] - from[1], to[0] - from[0]);
      strokes.length[next] = length / pieces;
      strokes.piece[next] = piece;
      strokes.pour[next] = pour;
    }
  }
  return strokes;
}
