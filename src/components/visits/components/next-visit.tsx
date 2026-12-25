import { MAX_ROOM_THUMBS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { ROOMS_BEFORE_SCROLL, UPCOMING_COPY as COPY } from '../constants/visits-constants';
import { photoCount } from '../utils/visits-utils';
import { QuoteLink } from './quote-link';
import { VisitProgress } from './visit-progress';

export function NextVisit({ visit }: { visit: Booking }) {
  const { date, time, quoteStatus, rooms } = visit;
  const day = fromDateKey(date);
  const scrolls = rooms.length > ROOMS_BEFORE_SCROLL;
  const photos = rooms.flatMap(({ imageUrls }) => imageUrls.slice(0, 1)).slice(0, MAX_ROOM_THUMBS);

  return (
    <article>
      <p className='text-[15px] text-[#6B655B]'>{COPY.next}</p>
      <time dateTime={`${date}T${time}`} className='mt-3 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 text-[#1C1A17]'>
        <span className='font-serif text-[44px] leading-[0.95] tracking-[-0.02em] sm:text-[60px] lg:text-[72px]'>
          {day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </span>{' '}
        <span className='text-[20px] tracking-[-0.02em] tabular-nums'>{formatTime(time)}</span>
      </time>

      {photos.length > 0 && (
        <div aria-hidden='true' className='mt-8 flex h-52 gap-2 sm:h-80'>
          {photos.map((url, i) => (
            <img key={i} src={url} alt='' decoding='async' className='h-full min-w-0 flex-1 rounded-xl bg-[#EAE4D8] object-cover' />
          ))}
        </div>
      )}

      <div className='mt-10 grid gap-x-16 gap-y-12 md:grid-cols-2'>
        <section aria-labelledby='next-rooms-title'>
          <h3 id='next-rooms-title' className='text-[15px] text-[#6B655B]'>{COPY.rooms}{scrolls && ` (${rooms.length})`}</h3>
          <ul
            aria-labelledby='next-rooms-title'
            tabIndex={scrolls ? 0 : undefined}
            className={`mt-3 divide-y divide-[#1C1A17]/15 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 ${
              scrolls ? 'max-h-[15.5rem] overflow-y-auto pr-4 pb-8 [scrollbar-color:rgba(28,26,23,0.25)_transparent] [scrollbar-width:thin] mask-[linear-gradient(black_calc(100%-3rem),transparent)]' : ''
            }`}
          >
            {rooms.map(({ name, imageUrls }, i) => (
              <li key={i} className='flex items-baseline justify-between gap-6 py-4'>
                <span className='min-w-0 text-[24px] leading-tight font-medium tracking-[-0.035em] wrap-anywhere text-[#1C1A17] lg:text-[28px]'>{name}</span>
                <span className='shrink-0 text-[15px] text-[#6B655B] tabular-nums'>{photoCount(imageUrls.length)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby='next-progress-title'>
          <h3 id='next-progress-title' className='text-[15px] text-[#6B655B]'>{COPY.progress}</h3>
          <VisitProgress visit={visit} />
          {quoteStatus && <div className='mt-8'><QuoteLink visit={visit} size='large' /></div>}
        </section>
      </div>
    </article>
  );
}
