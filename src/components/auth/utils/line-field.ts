import { LINE_FIELD } from '../constants/auth-constants';

type Stick = { x: number; y: number; dx: number; dy: number; angle: number; startsAt: number };

const { gap, length, radius, turn, push, breakRate, settleRate, holdMs, waveMs, rest, loose, restAlpha, looseAlpha } = LINE_FIELD;

const between = (min: number, max: number) => min + Math.random() * (max - min);

export function startLineField(canvas: HTMLCanvasElement, host: HTMLElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sticks: Stick[] = [];
  let cursor: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let unit = 1;
  let width = 0;
  let height = 0;
  let introduced = still;

  const draw = () => {
    const scale = canvas.width / width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1.25;
    for (const { x, y, dx, dy, angle } of sticks) {
      const looseness = Math.min(1, Math.abs(angle));
      const across = (Math.sin(angle) * length) / 2;
      const along = (Math.cos(angle) * length) / 2;
      ctx.globalAlpha = restAlpha + (looseAlpha - restAlpha) * looseness;
      ctx.strokeStyle = looseness > 0.15 ? loose : rest;
      ctx.beginPath();
      ctx.moveTo(x + dx - across, y + dy - along);
      ctx.lineTo(x + dx + across, y + dy + along);
      ctx.stroke();
    }
  };

  const step = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    let moving = false;

    for (const stick of sticks) {
      if (now < stick.startsAt) {
        moving = true;
        continue;
      }
      let [toX, toY, toAngle] = [0, 0, 0];
      if (cursor) {
        const fromX = stick.x - cursor.x;
        const fromY = stick.y - cursor.y;
        const distance = Math.hypot(fromX, fromY) || 1;
        if (distance < radius) {
          const force = (1 - distance / radius) ** 1.5;
          toX = (fromX / distance) * force * push;
          toY = (fromY / distance) * force * push;
          toAngle = (fromX < 0 ? -1 : 1) * force * turn;
        }
      }
      const ease = 1 - Math.exp(-(toAngle ? breakRate : settleRate) * dt);
      stick.dx += (toX - stick.dx) * ease;
      stick.dy += (toY - stick.dy) * ease;
      stick.angle += (toAngle - stick.angle) * ease;
      if (Math.abs(toX - stick.dx) + Math.abs(toY - stick.dy) + Math.abs(toAngle - stick.angle) * 20 > 0.05) {
        moving = true;
      } else {
        [stick.dx, stick.dy, stick.angle] = [toX, toY, toAngle];
      }
    }

    draw();
    frame = moving ? requestAnimationFrame(step) : 0;
    if (!moving) last = 0;
  };

  const wake = () => {
    if (!frame && !still) frame = requestAnimationFrame(step);
  };

  const layOut = () => {
    unit = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
    width = canvas.clientWidth / unit;
    height = canvas.clientHeight / unit;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);

    const start = performance.now() + holdMs;
    sticks = [];
    for (let x = gap / 2; x < width; x += gap) {
      for (let y = length / 2; y < height + length; y += length) {
        sticks.push({
          x,
          y,
          dx: introduced ? 0 : between(-gap, gap),
          dy: introduced ? 0 : between(-length / 2, length / 2),
          angle: introduced ? 0 : between(-Math.PI / 2, Math.PI / 2),
          startsAt: introduced ? 0 : start + (x / width) * waveMs + between(0, 250),
        });
      }
    }
    introduced = true;
    draw();
    wake();
  };

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    cursor = { x: (e.clientX - rect.left) / unit, y: (e.clientY - rect.top) / unit };
    wake();
  };
  const onLeave = () => {
    cursor = null;
    wake();
  };

  const observer = new ResizeObserver(layOut);
  observer.observe(canvas);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
  };
}
