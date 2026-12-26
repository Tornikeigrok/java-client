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
    <ol aria-label={COPY.progress} className='mt-7 grid rounded-[24px] bg-[#E6E7D7]/60 p-6 sm:mt-8 sm:p-8 sm:grid-cols-3 sm:gap-x-6'>
      {titles.map((title, i) => {
        const isDone = i < done;
        const isCurrent = i === current;
        const delay = MOTION.steps + i * MOTION.stepGap;
        return (
          <li key={title} aria-current={isCurrent ? 'step' : undefined} className='group/step relative flex min-w-0 gap-4 pb-6 last:pb-0 sm:block sm:pb-0'>
            <span
              aria-hidden='true'
              className={`absolute top-8 bottom-1 left-3 -ml-[0.5px] w-px origin-top motion-safe:animate-rule-y group-last/step:hidden sm:top-3 sm:-right-3 sm:bottom-auto sm:left-9 sm:ml-0 sm:h-px sm:w-auto sm:origin-left sm:motion-safe:animate-rule-x ${isDone ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/20'}`}
              style={startAt(delay + 150)}
            />
            <span
              aria-hidden='true'
              className={`grid size-6 shrink-0 place-items-center rounded-full motion-safe:animate-item-in ${
                isDone ? 'bg-[#4E5D41] text-[#FBFAF7]' : isCurrent ? 'border-[1.5px] border-[#C9963F] bg-[#FBFAF7] ring-5 ring-[#C9963F]/15' : 'border border-[#1C1A17]/25'
              }`}
              style={startAt(delay)}
            >
              {isDone ? <CheckIcon className='size-3.5' /> : isCurrent && <span className='size-2 rounded-full bg-[#C9963F]' />}
            </span>
            <div className='min-w-0 motion-safe:animate-item-in sm:mt-4' style={startAt(delay + 60)}>
              <p className={isCurrent ? 'font-serif text-[29px] leading-7 tracking-[-0.01em] text-[#1C1A17] italic' : `text-[16px] leading-7 ${isDone ? 'text-[#1C1A17]' : 'text-[#6B655B]'}`}>
                {title}
                {isDone && !isCurrent && <span className='sr-only'> (done)</span>}
              </p>
              {isCurrent && <p className='mt-2 text-[16px] leading-normal text-pretty text-[#5F594F]'>{body}</p>}
              {isCurrent && quoteReady && <div className='mt-4'><QuoteLink visit={visit} size='large' /></div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
