import { useId, useState } from 'react';
import type { BookingRoom } from '@/components/dashboard/hooks/use-book-visit';
import { ChevronIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { DETAILS_COPY as COPY } from '../constants/visits-constants';
import { photoCount } from '../utils/visits-utils';

const ROW = 'flex w-full items-center justify-between gap-5 border-t border-[#1C1A17]/15 py-4.5 text-left';
const NAME = 'min-w-0 font-serif text-[27px] leading-tight tracking-[-0.015em] wrap-anywhere';
const COUNT = 'flex shrink-0 items-center gap-4 text-[15px] text-[#5F594F] tabular-nums';

export function VisitRoom({ room: { name, imageUrls } }: { room: BookingRoom }) {
  const [open, setOpen] = useState(false);
  const photosId = useId();
  const count = photoCount(imageUrls.length);

  if (!imageUrls.length) {
    return (
      <p className={ROW}>
        <span className={NAME}>{name}</span>{' '}
        <span className={COUNT}>{count}</span>
      </p>
    );
  }

  return (
    <>
      <button
        type='button'
        aria-expanded={open}
        aria-controls={open ? photosId : undefined}
        onClick={() => setOpen(!open)}
        className={`group/room cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] ${ROW}`}
      >
        <span className={NAME}>{name}</span>{' '}
        <span className={COUNT}>
          {count}
          <span className='grid size-8 place-items-center rounded-full border border-[#1C1A17]/20 text-[#1C1A17] transition-colors duration-300 group-hover/room:border-[#4E5D41] group-aria-expanded/room:border-[#4E5D41] group-aria-expanded/room:bg-[#4E5D41] group-aria-expanded/room:text-[#FBFAF7]'>
            <ChevronIcon className='size-4 motion-safe:transition-[rotate] motion-safe:duration-300 group-aria-expanded/room:rotate-180' />
          </span>
        </span>
      </button>
      {open && (
        <ul id={photosId} className='grid grid-cols-2 gap-2.5 pt-1 pb-6 motion-safe:animate-answer-in sm:grid-cols-3'>
          {imageUrls.map((url, i) => (
            <li key={i}>
              <img src={url} alt={COPY.photoAlt(name, i + 1)} decoding='async' className='aspect-4/3 w-full rounded-xl bg-[#EAE4D8] object-cover' />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
