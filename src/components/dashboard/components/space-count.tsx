import { useState } from 'react';
import { MAX_SPACE_COUNT, SPACE_COUNT_COPY as COPY } from '../constants/dashboard-room-selection-constants';
import { countField } from '../utils/dashboard-booking-draft-utils';
import { EASE } from '../utils/dashboard-booking-shared-components';

const BUTTON =
  'relative grid size-8 cursor-pointer place-items-center rounded-full border border-[#FBFAF7]/50 outline-none transition-colors duration-300 after:absolute after:-inset-1.5 hover:border-[#FBFAF7] hover:bg-[#FBFAF7] hover:text-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#FBFAF7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#5E6E4F] aria-disabled:cursor-default aria-disabled:border-[#FBFAF7]/25 aria-disabled:bg-transparent aria-disabled:text-[#FBFAF7]/45';

export function SpaceCount({ space, initial }: { space: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const change = (by: number) => setCount((now) => Math.min(MAX_SPACE_COUNT, Math.max(1, now + by)));

  return (
    <div
      role='group'
      aria-label={COPY.group(space)}
      className={`invisible absolute bottom-3 left-4 flex items-center gap-3 text-[#FBFAF7] opacity-0 motion-safe:transition-[opacity,visibility] ${EASE} group-has-checked/cell:visible group-has-checked/cell:opacity-100`}
    >
      <span aria-hidden='true' className='text-[14px] sm:text-[15px]'>{COPY.label}</span>
      <button type='button' aria-label={COPY.fewer(space)} aria-disabled={count === 1} onClick={() => change(-1)} className={BUTTON}>
        <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'><path d='M6 12h12' /></svg>
      </button>
      <output className='min-w-[2ch] text-center text-[17px] font-medium tabular-nums'>{count}</output>
      <button type='button' aria-label={COPY.more(space)} aria-disabled={count === MAX_SPACE_COUNT} onClick={() => change(1)} className={BUTTON}>
        <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'><path d='M12 6v12M6 12h12' /></svg>
      </button>
      <input type='hidden' name={countField(space)} value={count} />
    </div>
  );
}
