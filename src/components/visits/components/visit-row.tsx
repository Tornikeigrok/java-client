import { MAX_ROOM_THUMBS, statusLabel } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { roomNames } from '../utils/visits-utils';
import { QuoteLink } from './quote-link';

const STATUS_DOT: Record<BookingStatus, string> = {
  REQUESTED: 'bg-[#C9963F]',
  CONFIRMED: 'bg-[#5E6E4F]',
  COMPLETED: 'bg-[#5E6E4F]',
  CANCELLED: 'border border-[#7A7368]',
};

export function VisitRow({ visit }: { visit: Booking }) {
  const { date, time, status, quoteStatus, rooms } = visit;
  const day = fromDateKey(date);
  const cancelled = status === 'CANCELLED';
  const photos = rooms.flatMap(({ imageUrls }) => imageUrls.slice(0, 1)).slice(0, MAX_ROOM_THUMBS);

  return (
    <li className='border-t border-[#1C1A17]/15 py-6 first:border-t-0 first:pt-0 last:pb-0'>
      <article className='grid gap-x-8 gap-y-3 sm:grid-cols-[170px_1fr_auto] sm:items-center'>
        <time dateTime={`${date}T${time}`} className='block'>
          <span className={`block font-serif text-[30px] leading-none tracking-[-0.015em] ${cancelled ? 'text-[#7A7368] line-through decoration-1' : 'text-[#1C1A17]'}`}>
            {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>{' '}
          <span className='mt-2 block text-[14px] text-[#6B655B] tabular-nums'>
            {day.toLocaleDateString('en-US', { weekday: 'long' })}, {formatTime(time)}
          </span>
        </time>
        <div className='min-w-0'>
          <h3 className='line-clamp-2 text-[18px] leading-snug font-medium tracking-[-0.02em] wrap-anywhere text-[#1C1A17]'>{roomNames(rooms)}</h3>
          <p className='mt-1 flex items-center gap-2 text-[14px] text-[#5F594F]'>
            <span aria-hidden='true' className={`size-2 rounded-full ${STATUS_DOT[status]}`} />
            {statusLabel(visit)}
          </p>
          {quoteStatus && <div className='mt-3'><QuoteLink visit={visit} size='small' /></div>}
        </div>
        {photos.length > 0 && (
          <div aria-hidden='true' className={`flex gap-1.5 max-sm:mt-2 ${cancelled ? 'opacity-50 grayscale' : ''}`}>
            {photos.map((url, i) => (
              <img key={i} src={url} alt='' loading='lazy' decoding='async' className='h-16 w-20 rounded-lg bg-[#EAE4D8] object-cover' />
            ))}
          </div>
        )}
      </article>
    </li>
  );
}
