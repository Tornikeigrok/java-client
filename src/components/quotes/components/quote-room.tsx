import type { BookingRoom } from '@/components/dashboard/hooks/use-book-visit';
import { ChevronIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { photoCount } from '@/components/visits/utils/visits-utils';
import { QUOTE_COPY as COPY } from '../constants/quotes-constants';

const ROW = 'flex min-h-16 items-center gap-4 py-3';
const NAME = 'min-w-0 flex-1 text-[18px] leading-snug tracking-[-0.015em] wrap-anywhere';
const COUNT = 'shrink-0 text-[14px] tabular-nums';

// A room in the quote. Opens to the photos the customer sent. They're lazy, so none download until then.
// Once the quote is answered or expired there's nothing left to check, so the row is grayed out and stays closed.
export function QuoteRoom({ room: { name, imageUrls }, closed }: { room: BookingRoom; closed: boolean }) {
  if (closed || !imageUrls.length) {
    return (
      <div className={`${ROW} ${closed ? 'text-[#7A7368]' : 'text-[#1C1A17]'}`}>
        <h3 className={NAME}>{name}</h3>
        {imageUrls.length > 0 && <span className={COUNT}>{photoCount(imageUrls.length)}</span>}
      </div>
    );
  }

  return (
    <details className='group/room [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-hidden motion-safe:[&::details-content]:[transition:height_450ms_cubic-bezier(0.16,1,0.3,1),content-visibility_450ms_allow-discrete] open:[&::details-content]:h-auto'>
      <summary className={`${ROW} cursor-pointer list-none rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] [&::-webkit-details-marker]:hidden`}>
        <h3 className={`${NAME} text-[#1C1A17] transition-colors group-hover/room:text-[#5E6E4F]`}>{name}</h3>
        <span className={`${COUNT} text-[#6B655B]`}>{photoCount(imageUrls.length)}</span>
        <ChevronIcon className='size-4 shrink-0 -rotate-90 text-[#1C1A17] transition-transform duration-300 group-open/room:rotate-0' />
      </summary>
      <ul className='grid grid-cols-2 gap-2 pt-1 pb-5 sm:grid-cols-3'>
        {imageUrls.map((url, i) => (
          <li key={i}>
            <img src={url} alt={COPY.photoAlt(name, i + 1)} loading='lazy' decoding='async' className='aspect-4/3 w-full rounded-xl bg-[#EAE4D8] object-cover' />
          </li>
        ))}
      </ul>
    </details>
  );
}
