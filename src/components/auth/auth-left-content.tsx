import { Link } from 'react-router';
import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { WINDOW_LIGHT_BACKGROUND } from '@/components/landing/constants/landing-body-constants';
import { AUTH_LEFT, AUTH_PHOTO } from './constants/auth-constants';

const SERIF = "font-['Instrument_Serif']";

export const AuthLeftContent = () => {
  return (
    <aside className='relative isolate hidden flex-col justify-between overflow-hidden rounded-[32px] bg-[#DDE3D3] p-10 lg:flex xl:p-12'>
      {/* Sunlight through a window, same as the landing's sage sections */}
      <div aria-hidden='true' className='pointer-events-none absolute top-[-20%] left-[-15%] -z-10 h-[140%] w-[70%] [transform:skew(-22deg,8deg)]'>
        <div className='size-full blur-[14px] will-change-transform motion-safe:animate-window-drift' style={{ background: WINDOW_LIGHT_BACKGROUND }} />
      </div>

      <Link to='/' className='group inline-flex items-baseline gap-1.5 self-start' aria-label={`${BRAND_NAME} home`}>
        <span className={`${SERIF} text-[32px] leading-none tracking-tight text-[#1C1A17]`}>
          Tidy<em className='text-[#5E6E4F]'>haus</em>
        </span>
        <span className='size-1.5 rounded-full bg-[#5E6E4F] transition-transform duration-300 group-hover:scale-150' />
      </Link>

      {/* Arched photo with a floating chip */}
      <div className='relative mx-auto my-10 w-full max-w-[340px] motion-safe:animate-item-in xl:max-w-[380px]'>
        <div className='aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[28px] bg-[#EDE8DE] shadow-[0_30px_60px_-30px_rgba(28,26,23,0.45)]'>
          <img {...AUTH_PHOTO} fetchPriority='high' decoding='async' className='size-full object-cover' />
        </div>

        <div className='absolute bottom-10 -left-8 flex items-center gap-3 rounded-2xl border border-white/60 bg-[#FDFCFA]/85 py-3 pr-5 pl-3 shadow-[0_12px_30px_-12px_rgba(28,26,23,0.35)] backdrop-blur-md'>
          <span className='grid size-9 place-items-center rounded-full bg-[#3E4A34] text-[#FBFAF7]'>
            <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
              <path d='M20 6 9 17l-5-5' />
            </svg>
          </span>
          <span className='flex flex-col'>
            <span className='text-[14px] font-medium text-[#1C1A17]'>{AUTH_LEFT.chipTitle}</span>
            <span className='text-[12px] text-[#7A7368]'>{AUTH_LEFT.chipBody}</span>
          </span>
        </div>
      </div>

      <div>
        <p className={`${SERIF} max-w-md text-[44px] leading-[1] tracking-[-0.02em] text-[#1C1A17] xl:text-[52px]`}>
          {AUTH_LEFT.quote} <em className='text-[#5E6E4F]'>{AUTH_LEFT.quoteAccent}</em>.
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
