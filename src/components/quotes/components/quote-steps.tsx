import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { CheckIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { QUOTE_COPY as COPY, QUOTE_MOTION as MOTION, QUOTE_STEPS } from '../constants/quotes-constants';
import type { QuoteStage } from '../hooks/use-quote';

// Where the request stands. In a row on a desktop, with the labels under the circles on a phone.
export function QuoteSteps({ status }: { status: QuoteStage }) {
  const steps = QUOTE_STEPS[status];
  const current = status === 'SENT' ? 1 : steps.length - 1;
  const lapsed = status === 'DECLINED' || status === 'EXPIRED' || status === 'CANCELLED';

  return (
    <ol aria-label={COPY.steps} className='mx-auto flex max-w-[820px]'>
      {steps.map((label, i) => {
        const isCurrent = i === current;
        const isDone = i < current || (isCurrent && (status === 'ACCEPTED' || status === 'COMPLETED'));
        const delay = MOTION.steps + i * MOTION.stepGap;
        return (
          <li
            key={i}
            aria-current={isCurrent ? 'step' : undefined}
            className='group/step relative flex flex-1 flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:last:flex-none'
          >
            <span
              aria-hidden='true'
              className={`grid size-6 shrink-0 place-items-center rounded-full motion-safe:animate-item-in ${
                isDone ? 'bg-[#3E4A34] text-[#FBFAF7]' : isCurrent && !lapsed ? 'bg-[#5E6E4F] ring-3 ring-[#5E6E4F]/25' : 'border border-[#7A7368]'
              }`}
              style={startAt(delay)}
            >
              {isDone ? <CheckIcon className='size-3.5' /> : isCurrent && <span className={`size-2 rounded-full ${lapsed ? 'bg-[#7A7368]' : 'bg-[#FBFAF7]'}`} />}
            </span>
            <span className={`text-[13px] leading-snug motion-safe:animate-item-in sm:text-[15px] ${isCurrent ? 'font-medium text-[#3E4A34]' : 'text-[#5F594F]'}`} style={startAt(delay + 60)}>
              {label}
              {isDone && !isCurrent && <span className='sr-only'> (done)</span>}
            </span>
            <span
              aria-hidden='true'
              className={`absolute top-3 right-[calc(-50%+1.25rem)] left-[calc(50%+1.25rem)] h-px origin-left motion-safe:animate-rule-x group-last/step:hidden sm:static sm:mr-3 sm:flex-1 ${
                i < current ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/15'
              }`}
              style={startAt(delay + 150)}
            />
          </li>
        );
      })}
    </ol>
  );
}
