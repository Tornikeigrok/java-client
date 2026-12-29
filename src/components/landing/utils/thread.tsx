import { m, useTransform, type MotionValue } from 'motion/react';
import { THREAD_TALL, THREAD_WIDE, type ThreadShape } from '../constants/landing-steps-constants';
import { buildThread } from './thread-path';

const INK = '#1C1A17';
const SAGE = '#5E6E4F';

const prepare = (shape: ThreadShape, tall: boolean) => {
  const { points, at } = buildThread(shape);
  const d = points.map(({ along, across }) => (tall ? [across, along] : [along, across]).map((n) => n.toFixed(1)).join(' ')).join('L');
  const [width, height] = tall ? [shape.height, shape.length] : [shape.length, shape.height];
  const percent = (progress: number, axis: 'x' | 'y') => {
    const { along, across } = at(progress);
    return (axis === 'x') === tall ? `${(across / shape.height) * 100}%` : `${(along / shape.length) * 100}%`;
  };
  return { at, d: `M${d}`, width, height, percent };
};

const THREADS = { wide: prepare(THREAD_WIDE, false), tall: prepare(THREAD_TALL, true) };

export function Thread({ layout, progress, className }: { layout: keyof typeof THREADS; progress: MotionValue<number>; className: string }) {
  const { at, d, width, height, percent } = THREADS[layout];
  const gradient = `thread-${layout}`;
  const offset = useTransform(progress, (p) => 1 - at(p).drawn);
  const x = useTransform(progress, (p) => percent(p, 'x'));
  const y = useTransform(progress, (p) => percent(p, 'y'));
  const tip = useTransform(progress, [0, 0.02], [0, 1]);

  return (
    <div className={`pointer-events-none ${className}`} aria-hidden='true'>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio='none' className='absolute inset-0 size-full' fill='none'>
        <defs>
          <linearGradient id={gradient} gradientUnits='userSpaceOnUse' x1='0' y1='0' x2={layout === 'wide' ? width : 0} y2={layout === 'wide' ? 0 : height}>
            <stop offset='0.25' stopColor={INK} />
            <stop offset='0.65' stopColor={SAGE} />
          </linearGradient>
        </defs>
        <m.path d={d} stroke={`url(#${gradient})`} strokeWidth='1.75' strokeLinejoin='round' pathLength={1} strokeDasharray='1 1' style={{ strokeDashoffset: offset }} />
      </svg>
      <m.div className='absolute inset-0 will-change-transform' style={{ x, y, opacity: tip }}>
        <span className='absolute -top-[5px] -left-[5px] size-2.5 rounded-full bg-[#5E6E4F] ring-[6px] ring-[#5E6E4F]/15' />
      </m.div>
    </div>
  );
}
