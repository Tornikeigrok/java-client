import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { AUTH_LEFT } from './constants/auth-constants';
import { startLineField } from './utils/line-field';

export const AuthLeftContent = () => {
  const panel = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (panel.current && canvas.current) return startLineField(canvas.current, panel.current);
  }, []);

  return (
    <aside
      ref={panel}
      className='relative hidden w-1/2 shrink-0 flex-col justify-between px-7 pt-6 pb-7 text-[#1C1A17] lg:flex'
    >
      <canvas
        ref={canvas}
        aria-hidden='true'
        className='pointer-events-none absolute -top-3 -left-3 h-[calc(100%+1.5rem)] w-[calc(100%+0.75rem)] mask-[linear-gradient(transparent_5%,black_26%,black_48%,transparent_76%)]'
      />

      <Link to='/' className='group relative inline-flex items-baseline gap-1.5 self-start' aria-label={`${BRAND_NAME} home`}>
        <span className='font-serif text-[28px] leading-none tracking-tight'>
          Dwell<em className='text-[#5E6E4F]'>ody</em>
        </span>
        <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
      </Link>

      <div className='pointer-events-none relative'>
        <p className='text-[clamp(38px,3.7vw,60px)] leading-[0.95] font-medium tracking-[-0.045em] motion-safe:animate-item-in'>
          {AUTH_LEFT.quote}
          <br />
          <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{AUTH_LEFT.quoteAccent}</em>.
        </p>
        <ul className='mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#4A463F]'>
          {AUTH_LEFT.proof.map((point) => (
            <li key={point} className='flex items-center gap-2'>
              <span className='size-1.5 rounded-full bg-[#5E6E4F]' />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
