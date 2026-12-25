import { useState, type CSSProperties, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT, BRANCHES, DAYLIGHT, WINDOW } from './constants/auth-constants';
import { BRANCH_LEAVES, BRANCH_STEM, BRANCH_VIEWBOX, daylightAt } from './utils/daylight-utils';

// Fine plaster grain: one small noise tile, painted once.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.11  0 0 0 0 0.1  0 0 0 0 0.09  0.5 0 0 0 -0.12'/></filter><rect width='240' height='240' filter='url(#g)'/></svg>",
)}")`;

// The light shifts a little with the cursor (--lean-x/y, -1 to 1), and the leaves, being closer, shift more.
const LEAN = 'motion-safe:transition-[translate] motion-safe:duration-[1400ms] motion-safe:ease-out';

// The whole panel's box, seen from inside the window's box, so the branches can be placed in % of the panel. Its origin is the
// middle of the window: the slant is undone around the same point it was applied.
const PANEL_IN_WINDOW: CSSProperties = {
  left: `${(-WINDOW.left / WINDOW.width) * 100}%`,
  top: `${(-WINDOW.top / WINDOW.height) * 100}%`,
  width: `${(100 / WINDOW.width) * 100}%`,
  height: `${(100 / WINDOW.height) * 100}%`,
  transformOrigin: `${WINDOW.left + WINDOW.width / 2}% ${WINDOW.top + WINDOW.height / 2}%`,
};

// Leaves only cast a shadow where there is light: everything outside the window is masked off, with soft edges like the light's.
const SOFT_EDGES = 'mask-intersect mask-[linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent),linear-gradient(transparent,black_12px,black_calc(100%-12px),transparent)]';

// Sunlight from a window on a bare wall, with leaves moving in it. Only opacity and transforms animate.
function WallLight({ slant }: { slant: number }) {
  return (
    <div className='pointer-events-none absolute inset-0' aria-hidden='true'>
      <div className='absolute inset-0 motion-safe:animate-callout-in motion-safe:[animation-duration:2400ms]'>
        {/* Dims and brightens slowly, like a cloud passing. */}
        <div className='absolute inset-0 motion-safe:animate-sunbeam motion-safe:[animation-duration:14s]'>
          <div
            className={`absolute motion-safe:[translate:calc(var(--lean-x,0)*10px)_calc(var(--lean-y,0)*8px)] ${LEAN}`}
            style={{ left: `${WINDOW.left}%`, top: `${WINDOW.top}%`, width: `${WINDOW.width}%`, height: `${WINDOW.height}%` }}
          >
            {/* The bars are the shade showing between the panes. */}
            <div className='absolute inset-0 grid gap-4 bg-(--shade) blur-[4px]' style={{ gridTemplateColumns: `repeat(${WINDOW.columns}, 1fr)`, transform: `skewY(${slant}deg)` }}>
              {WINDOW.rowStrength.flatMap((opacity, row) =>
                Array.from({ length: WINDOW.columns }, (_, column) => <span key={`${row}-${column}`} className='bg-(--light)' style={{ opacity }} />),
              )}
            </div>

            <div className={`absolute inset-0 ${SOFT_EDGES}`} style={{ transform: `skewY(${slant}deg)` }}>
              <div
                className={`absolute motion-safe:[translate:calc(var(--lean-x,0)*16px)_calc(var(--lean-y,0)*10px)] ${LEAN}`}
                style={{ ...PANEL_IN_WINDOW, transform: `skewY(${-slant}deg)` }}
              >
                {BRANCHES.map(({ x, y, width, angle, blur, opacity, seconds }) => (
                  <div
                    key={`${x}-${y}`}
                    className='absolute origin-left'
                    style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, opacity, transform: `translateY(-50%) rotate(${angle}deg)` }}
                  >
                    <svg
                      viewBox={BRANCH_VIEWBOX}
                      className='block w-full origin-left overflow-visible motion-safe:animate-sway'
                      style={{ filter: `blur(${blur}px)`, animationDuration: `${seconds}s`, animationDelay: `${-seconds / 2}s` }}
                    >
                      <path d={BRANCH_STEM} fill='none' stroke='var(--shade)' strokeWidth='5' strokeLinecap='round' />
                      <path d={BRANCH_LEAVES} fill='var(--shade)' />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className='absolute inset-0 opacity-10' style={{ backgroundImage: GRAIN }} />
    </div>
  );
}

export const AuthLeftContent = () => {
  // The visitor's own time of day, read once.
  const [{ greeting, wall, light, shade, ink, accent, slant }] = useState(() => daylightAt(new Date().getHours(), DAYLIGHT));

  const lean = (el: HTMLElement, x: number, y: number) => {
    el.style.setProperty('--lean-x', x.toFixed(3));
    el.style.setProperty('--lean-y', y.toFixed(3));
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    lean(e.currentTarget, ((e.clientX - rect.left) / rect.width) * 2 - 1, ((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  return (
    <aside
      onPointerMove={onPointerMove}
      onPointerLeave={(e) => lean(e.currentTarget, 0, 0)}
      className='relative hidden flex-col justify-between overflow-hidden rounded-[32px] bg-(--wall) p-10 text-(--ink) lg:flex xl:p-12'
      style={{ '--wall': wall, '--light': light, '--shade': shade, '--ink': ink, '--accent': accent } as CSSProperties}
    >
      <WallLight slant={slant} />

      <div className='relative flex items-baseline justify-between gap-6'>
        <Link to='/' className='group inline-flex items-baseline gap-1.5' aria-label={`${BRAND_NAME} home`}>
          <span className='font-serif text-[32px] leading-none tracking-tight'>
            Tidy<em className='text-(--accent)'>haus</em>
          </span>
          <span className='size-1.5 rounded-full bg-(--accent) transition-transform duration-300 group-hover:scale-150' />
        </Link>
        <p className='text-[14px]'>{greeting}</p>
      </div>

      <div className='relative'>
        <p className='text-[56px] leading-[0.95] font-medium tracking-[-0.045em] xl:text-[72px]'>
          {AUTH_LEFT.quote}
          <br />
          <em className='font-serif font-normal tracking-[-0.01em] text-(--accent)'>{AUTH_LEFT.quoteAccent}</em>.
        </p>
        <ul className='mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-(--ink)/15 pt-6'>
          {AUTH_LEFT.proof.map((point) => (
            <li key={point} className='flex items-center gap-2 text-[14px]'>
              <span className='size-1.5 rounded-full bg-(--accent)' />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
