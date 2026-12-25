import { BOOKING_STATUS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { UPCOMING_COPY as COPY, VISITS_MOTION as MOTION } from '../constants/visits-constants';

export function VisitProgress({ visit: { status, quoteStatus } }: { visit: Booking }) {
  const confirmed = status === 'CONFIRMED';
  const done = confirmed ? COPY.steps.CONFIRMED.length : BOOKING_STATUS[status].done;
  const steps = confirmed ? COPY.steps.CONFIRMED : quoteStatus === 'SENT' ? COPY.steps.QUOTED : quoteStatus === 'EXPIRED' ? COPY.steps.EXPIRED : COPY.steps.REQUESTED;

  return (
    <ol className='mt-6'>
      {steps.map(({ title, body }, i) => {
        const isDone = i < done;
        const isCurrent = i === (confirmed ? done - 1 : done);
        const delay = MOTION.steps + i * MOTION.stepGap;
        return (
          <li key={title} aria-current={isCurrent ? 'step' : undefined} className='group/step relative flex gap-4 pb-6 last:pb-0'>
            <span
              aria-hidden='true'
              className={`absolute top-7.5 bottom-1.5 left-3 -ml-[0.5px] w-px origin-top rounded-full motion-safe:animate-rule-y group-last/step:hidden ${isDone ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/15'}`}
              style={startAt(delay + 150)}
            />
            <span
              aria-hidden='true'
              className={`grid size-6 shrink-0 place-items-center rounded-full motion-safe:animate-item-in ${
                isDone ? 'bg-[#5E6E4F] text-[#FBFAF7]' : isCurrent ? 'bg-[#C9963F]/20 ring-1 ring-[#C9963F]' : 'border border-[#1C1A17]/30'
              }`}
              style={startAt(delay)}
            >
              {isDone ? <CheckIcon className='size-3' /> : isCurrent && <span className='size-2 rounded-full bg-[#C9963F]' />}
            </span>
            <div className='min-w-0 motion-safe:animate-item-in' style={startAt(delay + 60)}>
              <p className={isCurrent ? 'font-serif text-[26px] leading-6 tracking-[-0.015em] text-[#1C1A17]' : `text-[15px] leading-6 tracking-[-0.015em] ${isDone ? 'text-[#1C1A17]' : 'text-[#6B655B]'}`}>
                {title}
                {isDone && !isCurrent && <span className='sr-only'> (done)</span>}
              </p>
              <p className={`text-[14px] leading-normal text-[#6B655B] ${isCurrent ? 'mt-1.5' : ''}`}>{body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
