import { ACTS, DOORS, STROKES, WALK } from '../constants/landing-phrases-constants';
import { locate } from './phrase-timeline';
import {
  CLOTHES_GAP,
  cutIntoStrokes,
  FIGURES,
  FIGURE_SIZE,
  HANGS_FROM,
  KEYHOLE,
  KEY_PIECE,
  LAST_DOOR,
  partClothes,
  PIECES,
  SHELF_SPLIT,
  type FigureName,
  type Strokes,
} from './stroke-figures';

type Group = {
  color: string;
  count: number;
  homeX: Float32Array;
  homeY: Float32Array;
  homeAngle: Float32Array;
  phase: Float32Array;
  bend: Float32Array;
  scenes: { strokes: Strokes; slot: Uint16Array; delay: Float32Array }[];
};

type Eye = { fromX: number; fromY: number; x: number; y: number; zoom: number };
type Opening = { side: number; above: number; below: number; round: boolean; settled: number; scale: number };
type Layer = { opening?: Opening; scene: number; gathered: number; poured: number; turn: number; part: number; slide: number; eye: Eye; nudge: number; time: number };

const { ripple, pourRipple, pointer: reach } = STROKES;
const WIDE_FROM = 1024;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const within = (value: number, span?: number[]) => (span ? clamp((value - span[0]) / (span[1] - span[0])) : 0);
const fill = (count: number, make: () => number) => Float32Array.from({ length: count }, make);

function shuffled(count: number) {
  const order = Uint16Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function buildGroup(kind: 'main' | 'accent', count: number, names: FigureName[]): Group {
  return {
    color: STROKES.colors[kind],
    count,
    homeX: fill(count, Math.random),
    homeY: fill(count, Math.random),
    homeAngle: fill(count, () => Math.random() * Math.PI),
    phase: fill(count, () => Math.random() * 2 * Math.PI),
    bend: fill(count, () => (Math.random() - 0.5) * 0.7),
    scenes: names.map((name) => {
      const strokes = cutIntoStrokes(FIGURES[name]()[kind], count);
      const slot = shuffled(count);
      return { strokes, slot, delay: Float32Array.from(slot, (target) => 0.65 * (strokes.x[target] / FIGURE_SIZE.width) + 0.35 * Math.random()) };
    }),
  };
}

export function startStrokeField(canvas: HTMLCanvasElement, host: HTMLElement, names: FigureName[], readProgress: () => number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0, toX: 0, toY: 0, strength: 0, active: false };
  let groups: Group[] = [];
  let wide: boolean | null = null;
  let width = 0;
  let height = 0;
  let unit = 1;
  let place = { x: 0, y: 0, scale: 1 };
  let progress = readProgress();
  let frame = 0;
  let last = 0;
  let drawnAs = '';

  const drawLight = (pen: CanvasRenderingContext2D, x: number, y: number, door: { side: number; above: number; below: number }, strength: number, swing: number, lineWidth: number) => {
    const away = (across: number) => 1 / (1 + DOORS.depth * across * Math.sin(swing));
    const gap = Math.min(1, (1 - Math.cos(swing)) * away(1));
    const reachOfLight = Math.min(door.side * 9, Math.hypot(width, height));
    const glow = pen.createRadialGradient(x, y, 0, x, y, reachOfLight);
    glow.addColorStop(0, 'rgba(251, 250, 247, 0.36)');
    glow.addColorStop(0.35, 'rgba(251, 250, 247, 0.09)');
    glow.addColorStop(1, 'rgba(251, 250, 247, 0)');
    pen.globalAlpha = strength * (0.35 + 0.65 * gap);
    pen.fillStyle = glow;
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = strength;

    const sill = y + door.below;
    const nearSide = door.side * LAST_DOOR.floorReach;
    const nearEdge = y + door.below * LAST_DOOR.floorReach;
    const spill = pen.createLinearGradient(0, sill, 0, nearEdge);
    spill.addColorStop(0, 'rgba(251, 250, 247, 0.62)');
    spill.addColorStop(0.12, 'rgba(251, 250, 247, 0.34)');
    spill.addColorStop(0.45, 'rgba(251, 250, 247, 0.12)');
    spill.addColorStop(1, 'rgba(251, 250, 247, 0)');
    pen.fillStyle = spill;
    pen.beginPath();
    pen.moveTo(x - door.side * gap, sill);
    pen.lineTo(x + door.side * gap, sill);
    pen.lineTo(x + nearSide * gap, nearEdge);
    pen.lineTo(x - nearSide * gap, nearEdge);
    pen.fill();

    pen.fillStyle = WALK.light;
    pen.fillRect(x - door.side, y - door.above, door.side * 2, door.above + door.below);
    if (gap === 1) return;

    const tall = door.above + door.below;
    const detail = clamp(door.side / (40 * unit) - 0.3);
    pen.save();
    pen.beginPath();
    pen.rect(x - door.side, y - door.above, door.side * 2, tall);
    pen.clip();
    pen.fillStyle = DOORS.color;
    pen.strokeStyle = STROKES.colors.accent;
    pen.lineWidth = lineWidth;
    for (const hinge of [-1, 1]) {
      const at = (across: number, down: number) => {
        const shrink = away(across);
        return [x + hinge * door.side * (1 - across * Math.cos(swing)) * shrink, y + (tall * down - door.above) * shrink] as const;
      };
      const trace = (left: number, top: number, right: number, bottom: number) => {
        pen.beginPath();
        pen.moveTo(...at(left, top));
        pen.lineTo(...at(right, top));
        pen.lineTo(...at(right, bottom));
        pen.lineTo(...at(left, bottom));
        pen.closePath();
      };
      pen.globalAlpha = strength;
      trace(0, 0, 1, 1);
      pen.fill();
      pen.stroke();
      pen.globalAlpha = strength * detail;
      trace(0.18, 0.08, 0.82, 0.44);
      pen.stroke();
      trace(0.18, 0.54, 0.82, 0.92);
      pen.stroke();
      const [knobX, knobY] = at(0.91, 0.49);
      pen.beginPath();
      pen.arc(knobX, knobY, door.side * 0.035 * away(0.91), 0, 2 * Math.PI);
      pen.stroke();
    }
    pen.restore();
  };

  const drawLayer = (pen: CanvasRenderingContext2D, { scene, gathered, poured, turn, part, slide, eye, nudge, time, opening }: Layer) => {
    const name = names[scene];
    const face = name === 'key' ? Math.cos(Math.PI * smooth(turn)) : 1;
    const clothes = name === 'closet' && part > 0 ? Array.from({ length: PIECES }, (_, piece) => (piece ? partClothes(piece, part) : { shift: 0, sway: 0 })) : null;
    const split = place.x + SHELF_SPLIT * place.scale;
    const zoom = opening ? opening.scale : eye.zoom;
    const radius = reach.radius * unit;
    const looseLength = STROKES.looseLength * unit;

    pen.lineWidth = STROKES.lineWidth * unit * zoom ** 0.2;
    pen.globalAlpha = (STROKES.looseAlpha + (1 - STROKES.looseAlpha) * smooth(gathered)) * Math.min(1, zoom * 3);

    for (const group of groups) {
      const { strokes, slot, delay } = group.scenes[scene];
      pen.strokeStyle = group.color;
      pen.beginPath();

      for (let i = 0; i < group.count; i++) {
        const target = slot[i];
        const phase = group.phase[i];
        const piece = strokes.piece[target];
        const pour = strokes.pour[target];
        const t = smooth(clamp(pour < 0 ? gathered * (1 + ripple) - delay[i] * ripple : poured * (1 + pourRipple) - pour * pourRipple));

        const looseX = group.homeX[i] * width + Math.sin(time * 0.35 + phase) * 14 * unit;
        const looseY = group.homeY[i] * height + Math.cos(time * 0.28 + phase * 1.7) * 14 * unit;
        const looseAngle = group.homeAngle[i] + Math.sin(time * 0.3 + phase) * 0.35;

        let targetX = strokes.x[target];
        const targetY = strokes.y[target];
        let lean = 0;
        if (clothes) {
          const { shift, sway } = clothes[piece];
          lean = sway;
          targetX += shift + sway * (targetY - HANGS_FROM);
        }

        const deltaX = place.x + targetX * place.scale - looseX;
        const deltaY = place.y + targetY * place.scale - looseY;
        const bow = t * (1 - t) * 4 * group.bend[i];
        let x = looseX + deltaX * t - deltaY * bow;
        let y = looseY + deltaY * t + deltaX * bow;

        const halfTurns = Math.round((strokes.angle[target] - group.homeAngle[i]) / Math.PI);
        let angle = looseAngle + (strokes.angle[target] - halfTurns * Math.PI - looseAngle) * t;
        const half = ((looseLength + (strokes.length[target] * place.scale - looseLength) * t) / 2) * zoom;

        if (slide > 0) x += piece < 0 ? -split * 1.02 * slide : (width - split) * 1.02 * slide;

        const turned = piece === KEY_PIECE ? face : 1;
        if (turned !== 1) {
          const axis = place.x + KEYHOLE.x * place.scale;
          x = axis + (x - axis) * turned;
        }

        if (opening) {
          const across = (looseX / width) * 2 - 1;
          const down = (looseY / height) * 2 - 1;
          const reachX = opening.round ? across * Math.sqrt(Math.max(0, 1 - (down * down) / 2)) : across;
          const reachY = opening.round ? down * Math.sqrt(Math.max(0, 1 - (across * across) / 2)) : down;
          const filledX = reachX * opening.side;
          const filledY = reachY * (reachY < 0 ? opening.above : opening.below);
          x = eye.x + filledX + ((looseX - eye.x) * eye.zoom - filledX) * opening.settled;
          y = eye.y + filledY + ((looseY - eye.y) * eye.zoom - filledY) * opening.settled;
        } else if (zoom !== 1) {
          x = eye.x + (x - eye.fromX) * zoom;
          y = eye.y + (y - eye.fromY) * zoom;
        }
        if (x + half < 0 || x - half > width || y + half < 0 || y - half > height) continue;

        if (nudge > 0.005) {
          const fromX = x - pointer.x;
          const fromY = y - pointer.y;
          const distance = Math.hypot(fromX, fromY) || 1;
          if (distance < radius) {
            const force = (1 - distance / radius) ** 2 * nudge;
            x += (fromX / distance) * force * reach.push * unit;
            y += (fromY / distance) * force * reach.push * unit;
            angle += Math.sin(phase) * force * reach.turn;
          }
        }

        const dy = Math.sin(angle) * half;
        const dx = Math.cos(angle) * half * turned + lean * dy;
        pen.moveTo(x - dx, y - dy);
        pen.lineTo(x + dx, y + dy);
      }
      pen.stroke();
    }
  };

  const eyeOnto = (figureX: number, figureY: number, zoom: number): Eye => {
    const x = place.x + figureX * place.scale;
    const y = place.y + figureY * place.scale;
    return { fromX: x, fromY: y, x, y, zoom };
  };

  const passThrough = (name: FigureName, pass: number) => {
    const portal = name === 'key' ? KEYHOLE : name === 'closet' ? CLOTHES_GAP : null;
    if (!portal) return { eye: eyeOnto(SHELF_SPLIT, 0.5, 1), beyond: 1, opening: undefined };
    const { x, y } = eyeOnto(portal.x, portal.y, 1);
    const farX = Math.max(x, width - x);
    const fits =
      'radius' in portal
        ? Math.hypot(farX, Math.max(y, height - y)) / portal.radius
        : Math.max(farX / portal.side, y / portal.above, (height - y) / portal.below);
    const fullZoom = Math.max(1, (1.05 * fits) / place.scale);
    const zoom = fullZoom ** (pass ** 1.5);
    const grown = place.scale * zoom;
    const size = 'radius' in portal ? { side: portal.radius, above: portal.radius, below: portal.radius } : portal;
    const settled = smooth(pass * pass);
    const side = size.side * grown;
    const inner = zoom / fullZoom;
    const opening: Opening = {
      side,
      above: size.above * grown,
      below: size.below * grown,
      round: 'radius' in portal,
      settled,
      scale: Math.min(1, (side * 2) / width) * (1 - settled) + inner * settled,
    };
    return { eye: eyeOnto(portal.x, portal.y, zoom), beyond: inner, opening };
  };

  const drawBeyond = (pen: CanvasRenderingContext2D, scene: number, pass: number, eye: Eye, scale: number, opening: Opening | undefined, time: number) => {
    const { headStart } = ACTS[names[scene]];
    pen.save();
    if (names[scene - 1] === 'pantry') {
      const split = eye.x;
      pen.beginPath();
      pen.rect(split - split * 1.02 * smooth(pass), 0, width * 1.02 * smooth(pass), height);
      pen.clip();
    }
    drawLayer(pen, { scene, gathered: headStart * pass, poured: 0, turn: 0, part: 0, slide: 0, eye: { ...eye, zoom: scale }, nudge: 0, time, opening });
    pen.restore();
  };

  const draw = (now: number) => {
    const { scene, local, walk } = locate(progress);
    const act = ACTS[names[scene]];
    const closing = scene === names.length - 1;
    const gathered = still ? 1 : act.headStart + (1 - act.headStart) * within(local, act.gather);
    const poured = still ? 1 : within(local, act.pour);
    const turn = still ? 0 : within(local, act.turn);
    const part = still ? 0 : within(local, act.part);
    const pass = still ? 0 : within(local, act.pass);

    const nudge = pointer.strength * clamp(1 - Math.max(walk, pass) * 8);
    const atRest = [turn, part, pass, walk].every((amount) => amount === 0 || amount === 1);
    const resting = gathered === 1 && (!act.pour || poured === 1) && atRest && nudge < 0.005;
    const state = resting ? [scene, turn, part, pass, walk].join() : '';
    if (state && state === drawnAs) return;
    drawnAs = state;

    const density = canvas.width / width;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);
    host.toggleAttribute('data-through', walk === 1);
    const time = now / 1000;

    if (closing) {
      const doorX = place.x + LAST_DOOR.x * place.scale;
      const doorY = place.y + LAST_DOOR.y * place.scale;
      const arrival = still ? 0 : clamp(walk / WALK.arrivesAt);
      const centring = smooth(clamp(arrival * 1.4));
      const side = LAST_DOOR.side * place.scale;
      const above = LAST_DOOR.above * place.scale;
      const below = LAST_DOOR.below * place.scale;
      const fullZoom = 1.05 * Math.max(width / 2 / side, height / 2 / above, height / 2 / below);
      const zoom = fullZoom ** (arrival ** 1.6);
      const eye = { fromX: doorX, fromY: doorY, x: doorX + (width / 2 - doorX) * centring, y: doorY + (height / 2 - doorY) * centring, zoom };
      const lit = smooth(within(gathered, [act.headStart, 1]));
      const swing = DOORS.ajar * lit + (DOORS.open - DOORS.ajar) * smooth(within(arrival, DOORS.opens));
      drawLight(ctx, eye.x, eye.y, { side: side * zoom, above: above * zoom, below: below * zoom }, lit, swing, STROKES.lineWidth * unit * zoom ** 0.2);
      drawLayer(ctx, { scene, gathered, poured, turn, part, slide: 0, eye, nudge, time });
    } else {
      const { eye, beyond, opening } = passThrough(names[scene], pass);
      const slide = names[scene] === 'pantry' ? smooth(pass) : 0;
      if (pass > 0) drawBeyond(ctx, scene + 1, pass, eye, beyond, opening, time);
      drawLayer(ctx, { scene, gathered, poured, turn, part, slide, eye, nudge, time });
    }

    if (still && walk > 0) {
      ctx.globalAlpha = walk;
      ctx.fillStyle = WALK.light;
      ctx.fillRect(0, 0, width, height);
    }
  };

  const step = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;

    const gap = readProgress() - progress;
    progress = still || Math.abs(gap) < 0.00005 ? readProgress() : progress + gap * (1 - Math.exp(-STROKES.follow * dt));

    const ease = 1 - Math.exp(-9 * dt);
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * ease;

    draw(now);
    frame = requestAnimationFrame(step);
  };

  const layOut = () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    unit = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(STROKES.maxPixels / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);

    const nowWide = window.innerWidth >= WIDE_FROM;
    if (nowWide !== wide) {
      wide = nowWide;
      const count = STROKES.count[wide ? 'wide' : 'narrow'];
      const accents = Math.round(count * STROKES.accentShare);
      groups = [buildGroup('main', count - accents, names), buildGroup('accent', accents, names)];
    }

    const { left, right, top, bottom } = STROKES.frame[wide ? 'wide' : 'narrow'];
    const scale = Math.min(((right - left) * width) / FIGURE_SIZE.width, ((bottom - top) * height) / FIGURE_SIZE.height);
    place = {
      scale,
      x: ((left + right) * width - FIGURE_SIZE.width * scale) / 2,
      y: ((top + bottom) * height - FIGURE_SIZE.height * scale) / 2,
    };
    drawnAs = '';
    draw(performance.now());
  };

  const onMove = (e: PointerEvent) => {
    if (still || e.pointerType !== 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    pointer.toX = e.clientX - rect.left;
    pointer.toY = e.clientY - rect.top;
    if (!pointer.active && pointer.strength < 0.05) [pointer.x, pointer.y] = [pointer.toX, pointer.toY];
    pointer.active = true;
  };
  const onLeave = () => {
    pointer.active = false;
  };

  const sizes = new ResizeObserver(layOut);
  sizes.observe(canvas);
  const visibility = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entries[entries.length - 1].isIntersecting) frame = requestAnimationFrame(step);
  });
  visibility.observe(host);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    visibility.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
  };
}
