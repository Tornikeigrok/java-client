import { BOOKING_STATUS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { DETAILS_COPY as COPY, VISIT_STEPS, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { QuoteLink } from './quote-link';

export function VisitProgress({ visit }: { visit: Booking }) {
  const { status, quoteStatus } = visit;
  const confirmed = status === 'CONFIRMED';
  const quoteReady = !confirmed && quoteStatus === 'SENT';
  const { titles, body } = VISIT_STEPS[confirmed ? 'CONFIRMED' : quoteReady ? 'QUOTED' : quoteStatus === 'EXPIRED' ? 'EXPIRED' : 'REQUESTED'];
  const done = confirmed ? titles.length : BOOKING_STATUS[status].done;
  const current = confirmed ? done - 1 : done;

  return (
    <ol aria-label={COPY.progress}>
      {titles.map((title, i) => {
        const isDone = i < done;
        const isCurrent = i === current;
        const delay = MOTION.steps + i * MOTION.stepGap;
        return (
          <li key={title} aria-current={isCurrent ? 'step' : undefined} className='group/step relative flex gap-4 pb-5 last:pb-0'>
            <span
              aria-hidden='true'
              className={`absolute top-7.5 bottom-1.5 left-3 -ml-[0.5px] w-px origin-top motion-safe:animate-rule-y group-last/step:hidden ${isDone ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/15'}`}
              style={startAt(delay + 150)}
            />
            <span
              aria-hidden='true'
              className={`grid size-6 shrink-0 place-items-center rounded-full motion-safe:animate-item-in ${
                isDone ? 'bg-[#4E5D41] text-[#FBFAF7]' : isCurrent ? 'bg-[#C9963F]/20 ring-1 ring-[#C9963F]' : 'border border-[#1C1A17]/30'
              }`}
              style={startAt(delay)}
            >
              {isDone ? <CheckIcon className='size-3' /> : isCurrent && <span className='size-2 rounded-full bg-[#C9963F]' />}
            </span>
            <div className='min-w-0 motion-safe:animate-item-in' style={startAt(delay + 60)}>
              <p className={isCurrent ? 'font-serif text-[25px] leading-6 tracking-[-0.015em] text-[#1C1A17] italic' : 'text-[15px] leading-6 text-[#5F594F]'}>
                {title}
                {isDone && !isCurrent && <span className='sr-only'> (done)</span>}
              </p>
              {isCurrent && <p className='mt-1.5 text-[15px] leading-normal text-pretty text-[#5F594F]'>{body}</p>}
              {isCurrent && quoteReady && <div className='mt-4 mb-2'><QuoteLink visit={visit} size='large' /></div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
