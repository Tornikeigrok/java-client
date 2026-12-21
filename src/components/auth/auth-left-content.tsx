import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT, SHELF_BOARDS, SHELF_ITEMS, SHELF_PUSH, SHELF_TIDY_DELAY_MS } from './constants/auth-constants';

const SERIF = "font-['Instrument_Serif']";
const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

type Offset = { x: number; y: number; r: number };

function Shelf({ tidy }: { tidy: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const boxes = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef({ cursor: null as { x: number; y: number } | null, frame: 0, last: 0, offsets: SHELF_ITEMS.map((): Offset => ({ x: 0, y: 0, r: 0 })) });

  useEffect(() => {
    const state = sim.current;
    return () => cancelAnimationFrame(state.frame);
  }, []);

  const step = (now: number) => {
    const state = sim.current;
    const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
    state.last = now;
    const { radius, distance, tilt, push, settle } = SHELF_PUSH;
    let moving = !!state.cursor;

    SHELF_ITEMS.forEach((item, i) => {
      const target: Offset = { x: 0, y: 0, r: 0 };
      if (state.cursor) {
        const dx = item.x + item.w / 2 - state.cursor.x;
        const dy = item.y + item.h / 2 - state.cursor.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d < radius) {
          const f = (1 - d / radius) ** 2;
          target.x = (dx / d) * f * distance;
          target.y = (dy / d) * f * distance * 0.6;
          target.r = Math.sign(dx || 1) * f * tilt;
        }
      }
      const o = state.offsets[i];
      const rate = Math.abs(target.x) + Math.abs(target.y) > Math.abs(o.x) + Math.abs(o.y) ? push : settle;
      const k = 1 - Math.exp(-rate * dt);
      o.x += (target.x - o.x) * k;
      o.y += (target.y - o.y) * k;
      o.r += (target.r - o.r) * k;
      if (Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.r) > 0.02) moving = true;

      const el = boxes.current[i];
      if (el) {
        el.style.translate = `${o.x}cqw ${o.y}cqh`;
        el.style.rotate = `${o.r}deg`;
      }
    });

    state.frame = moving ? requestAnimationFrame(step) : 0;
    if (!moving) state.last = 0;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (prefersReducedMotion()) return;
    const rect = stage.current!.getBoundingClientRect();
    const state = sim.current;
    state.cursor = { x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 };
    if (!state.frame) state.frame = requestAnimationFrame(step);
  };

  return (
    <div
      ref={stage}
      onPointerMove={onPointerMove}
      onPointerLeave={() => (sim.current.cursor = null)}
      className='relative aspect-square w-full touch-pan-y [container-type:size]'
      aria-hidden='true'
    >
      {SHELF_BOARDS.map((y) => (
        <span key={y} className='absolute left-[6%] h-[1.4%] w-[88%] rounded-full bg-[#1C1A17]/85' style={{ top: `${y}%` }} />
      ))}

      {SHELF_ITEMS.map((item, i) => (
        <span
          key={i}
          className='absolute motion-safe:transition-[translate,rotate]'
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: `${item.w}%`,
            height: `${item.h}%`,
            translate: tidy ? '0 0' : `${item.mx - item.x}cqw ${item.my - item.y}cqh`,
            rotate: tidy ? '0deg' : `${item.mr}deg`,
            transitionDuration: '1000ms',
            transitionTimingFunction: 'cubic-bezier(0.16,1,0.3,1)',
            transitionDelay: `${i * 55}ms`,
          }}
        >
          <span
            ref={(el) => {
              boxes.current[i] = el;
            }}
            className='grid size-full place-items-center will-change-[translate,rotate]'
            style={{ background: item.bg, borderRadius: item.round, boxShadow: 'inset 0 0 0 1px rgba(28,26,23,0.12)' }}
          >
            {item.label && (
              <span
                className={`rounded-[2px] px-[0.5cqw] text-[1.9cqw] leading-[1.6] font-semibold tracking-[0.12em] uppercase transition-[opacity,scale] duration-300 ${
                  item.dark ? 'bg-[#FBFAF7] text-[#1C1A17]' : 'bg-[#1C1A17] text-[#FBFAF7]'
                } ${tidy ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
                style={{ transitionDelay: tidy ? `${SHELF_ITEMS.length * 55 + 500}ms` : '0ms' }}
              >
                {item.label}
              </span>
            )}
          </span>
        </span>
      ))}
    </div>
  );
}

export const AuthLeftContent = () => {
  const [tidy, setTidy] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setTimeout(() => setTidy(true), SHELF_TIDY_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <aside className='relative hidden flex-col justify-between overflow-hidden rounded-[32px] bg-[#F1ECE3] p-10 lg:flex xl:p-12'>
      <Link to='/' className='group inline-flex items-baseline gap-1.5 self-start' aria-label={`${BRAND_NAME} home`}>
        <span className={`${SERIF} text-[32px] leading-none tracking-tight text-[#1C1A17]`}>
          Tidy<em className='text-[#5E6E4F]'>haus</em>
        </span>
        <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
      </Link>

      <div className='mx-auto my-6 w-full max-w-[min(440px,44dvh)]'>
        <Shelf tidy={tidy} />
        <p className='mt-4 text-center text-[13px] text-[#7A7368]'>{AUTH_LEFT.hint}</p>
      </div>

      <div>
        <p className='text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] xl:text-[52px]'>
          {AUTH_LEFT.quote} <em className={`${SERIF} font-normal tracking-[-0.01em] text-[#5E6E4F]`}>{AUTH_LEFT.quoteAccent}</em>.
        </p>
        <ul className='mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#1C1A17]/10 pt-6'>
          {AUTH_LEFT.proof.map((point) => (
            <li key={point} className='flex items-center gap-2 text-[14px] text-[#3E4A34]'>
              <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
