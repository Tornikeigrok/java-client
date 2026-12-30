import { statusLabel } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { CLIP, startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { daysBetween, formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { DETAILS_COPY as COPY, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { isUpcoming } from '../utils/visits-utils';
import { CancelVisit } from './cancel-visit';
import { QuoteLink } from './quote-link';
import { RescheduleVisit } from './reschedule-visit';
import { VisitProgress } from './visit-progress';
import { VisitRoom } from './visit-room';

const LABEL = 'text-[16px] leading-6 font-medium text-[#1C1A17]';

export function VisitDetails({ visit, next, today }: { visit: Booking; next: boolean; today: string }) {
  const { date, time, status, quoteStatus, customerNote, businessName, visitAddress, rooms } = visit;
  const upcoming = isUpcoming(visit, today);

  return (
    <article aria-labelledby='visit-title' className='text-[#1C1A17]'>
      <div>
        <p className='text-[16px] font-medium text-[#4E5D41]'>{upcoming ? COPY.eyebrow(next, daysBetween(today, date)) : statusLabel(visit)}</p>
        <div className='mt-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-3'>
          <h2 id='visit-title' className={`${CLIP} pb-[0.14em] font-serif text-[46px] leading-none tracking-[-0.025em] italic sm:text-[60px] xl:text-[76px]`}>
            <time dateTime={`${date}T${time}`} className={`block motion-safe:animate-rise-in ${status === 'CANCELLED' ? 'text-[#7A7368] line-through decoration-1' : ''}`}>
              {fromDateKey(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </time>
          </h2>
          <p className='flex items-baseline gap-2.5 pb-2 motion-safe:animate-item-in' style={startAt(MOTION.arrival)}>
            <span className='text-[14px] text-[#6B655B]'>{COPY.arrival}</span>{' '}
            <span className='font-serif text-[32px] leading-none tracking-[-0.015em] whitespace-nowrap sm:text-[36px] tabular-nums'>{formatTime(time)}</span>
          </p>
        </div>
        {upcoming && <VisitProgress visit={visit} />}
        {upcoming && (
          <div className='mt-5 flex flex-wrap gap-2'>
            {status === 'CONFIRMED' && <RescheduleVisit visit={visit} />}
            <CancelVisit visit={visit} />
          </div>
        )}
      </div>

      <div className='mt-10 motion-safe:animate-item-in sm:mt-12' style={startAt(MOTION.rooms)}>
        <dl className='grid gap-y-10'>
          <div className='min-w-0'>
            <dt className={LABEL}>{COPY.rooms}</dt>
            <dd className='mt-3 border-b border-[#1C1A17]/15'>
              {rooms.map((room, i) => <VisitRoom key={i} room={room} />)}
            </dd>
          </div>
          {visitAddress && (
            <div className='min-w-0'>
              <dt className={LABEL}>{COPY.address}</dt>
              <dd className='mt-3 max-w-[60ch] text-[17px] leading-relaxed wrap-anywhere text-[#5F594F]'>
                {businessName && <span className='block text-[#1C1A17]'>{businessName}</span>}
                <span className='block'>{visitAddress}</span>
              </dd>
            </div>
          )}
          {customerNote && (
            <div className='min-w-0'>
              <dt className={LABEL}>{COPY.note}</dt>
              <dd className='mt-3 max-w-[60ch] text-[17px] leading-relaxed whitespace-pre-line wrap-anywhere text-[#5F594F]'>{customerNote}</dd>
            </div>
          )}
        </dl>
        {quoteStatus && !(upcoming && quoteStatus === 'SENT') && <div className='mt-7'><QuoteLink visit={visit} size='small' /></div>}
      </div>
    </article>
  );
}
