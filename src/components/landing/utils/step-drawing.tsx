import { BELONGINGS, SCENE_SIZE, SHELF_FRAME, type StepScene } from '../constants/landing-steps-constants';

const EASE = 'ease-[cubic-bezier(0.65,0,0.35,1)]';

// A small line drawing that stands on the stepped line and draws itself once the ink reaches its step.
// The plan is dashed, so it fades in instead: a dashed line can't also be drawn by its dash offset.
export function StepDrawing({ scene, on, className }: { scene: StepScene; on: boolean; className: string }) {
  const plan = scene === 'plan';
  const stroke = plan
    ? {
        strokeDasharray: '3 3',
        className: `motion-safe:transition-opacity motion-safe:duration-500 ${on ? 'opacity-100' : 'opacity-0'}`,
      }
    : {
        pathLength: 1,
        strokeDasharray: '1 1',
        strokeDashoffset: on ? 0 : 1,
        className: `motion-safe:transition-[stroke-dashoffset,fill-opacity] motion-safe:duration-900 ${EASE}`,
      };

  return (
    <svg
      viewBox={`0 0 ${SCENE_SIZE.width} ${SCENE_SIZE.height}`}
      width={`${SCENE_SIZE.width / 16}rem`}
      height={`${SCENE_SIZE.height / 16}rem`}
      fill='none'
      stroke={plan ? '#5E6E4F' : '#1C1A17'}
      strokeWidth='1.5'
      strokeLinejoin='round'
      className={`pointer-events-none overflow-visible ${className}`}
      aria-hidden='true'
    >
      {scene !== 'pile' && <path d={SHELF_FRAME} {...stroke} />}
      {BELONGINGS.map((item, i) => (
        <path
          key={item.name}
          d={item.d}
          transform={scene === 'pile' ? item.pile : item.shelf}
          // In the pile, the section's own colour hides whatever lies behind each thing.
          fill={plan ? 'none' : scene === 'pile' ? '#F1ECE3' : item.tone}
          fillOpacity={on ? 1 : 0}
          {...stroke}
          style={{ transitionDelay: on ? `${(i + 1) * 70}ms` : '0ms' }}
        />
      ))}
    </svg>
  );
}
