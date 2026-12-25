import { statusLabel } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { daysBetween, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { DETAILS_COPY as COPY } from '../constants/visits-constants';
import { isUpcoming, photoCount } from '../utils/visits-utils';
import { QuoteLink } from './quote-link';
import { VisitProgress } from './visit-progress';
import { VisitWeek } from './visit-week';

const LABEL = 'text-[14px] leading-6 text-[#6B655B]';
const ROW = 'grid gap-x-6 gap-y-1 border-b border-[#1C1A17]/12 py-4 first:pt-0 last:border-b-0 sm:grid-cols-[110px_1fr]';

export function VisitDetails({ visit, next, today }: { visit: Booking; next: boolean; today: string }) {
  const { date, time, status, quoteStatus, customerNote, rooms } = visit;
  const upcoming = isUpcoming(visit, today);

  return (
    <article aria-labelledby='visit-title'>
      <VisitWeek
        eyebrow={upcoming ? COPY.eyebrow(next, daysBetween(today, date)) : statusLabel(visit)}
        title={
          <time dateTime={`${date}T${time}`} className={status === 'CANCELLED' ? 'text-[#7A7368] line-through decoration-1' : ''}>
            {fromDateKey(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </time>
        }
        today={today}
        visit={visit}
      />

      <div className={`mt-8 grid gap-x-14 gap-y-10 ${upcoming ? 'md:grid-cols-[1fr_300px]' : ''}`}>
        <div className='min-w-0'>
          <dl className='text-[17px] leading-6 tracking-[-0.01em] text-[#1C1A17]'>
            <div className={ROW}>
              <dt className={LABEL}>{COPY.rooms}</dt>
              <dd className='space-y-1.5'>
                {rooms.map(({ name, imageUrls }, i) => (
                  <p key={i} className='flex items-baseline justify-between gap-4'>
                    <span className='min-w-0 font-medium wrap-anywhere'>{name}</span>
                    <span className='shrink-0 text-[14px] text-[#6B655B] tabular-nums'>{photoCount(imageUrls.length)}</span>
                  </p>
                ))}
              </dd>
            </div>
            {customerNote && (
              <div className={ROW}>
                <dt className={LABEL}>{COPY.note}</dt>
                <dd className='max-w-[56ch] text-[16px] leading-relaxed whitespace-pre-line wrap-anywhere text-[#5F594F]'>{customerNote}</dd>
              </div>
            )}
          </dl>
          {quoteStatus && !(upcoming && quoteStatus === 'SENT') && <div className='mt-4'><QuoteLink visit={visit} size='small' /></div>}
        </div>
        {upcoming && <VisitProgress visit={visit} />}
      </div>
    </article>
  );
}
