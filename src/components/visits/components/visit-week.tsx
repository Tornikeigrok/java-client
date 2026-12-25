import type { ReactNode } from 'react';
import type { BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { VISITS_MOTION as MOTION, WEEK_COPY as COPY } from '../constants/visits-constants';
import { weekOf } from '../utils/visits-utils';

const NOTCH_CURVE = 'before:absolute before:bottom-full before:left-0 before:size-7 before:bg-[radial-gradient(circle_at_100%_0,transparent_27.5px,#FBFAF7_28px)] after:absolute after:bottom-0 after:left-full after:size-7 after:bg-[radial-gradient(circle_at_100%_0,transparent_27.5px,#FBFAF7_28px)]';

const VISIT_DAY: Record<BookingStatus, string> = {
  REQUESTED: 'bg-[#FBFAF7] text-[#1C1A17] ring-2 ring-[#C9963F] ring-inset',
  CONFIRMED: 'bg-[#4E5D41] text-[#FBFAF7]',
  COMPLETED: 'bg-[#4E5D41] text-[#FBFAF7]',
  CANCELLED: 'bg-[#FBFAF7] text-[#6B655B] line-through decoration-1',
};

interface VisitWeekProps {
  eyebrow: string;
  title: ReactNode;
  today: string;
  visit?: { date: string; time: string; status: BookingStatus };
}

export function VisitWeek({ eyebrow, title, today, visit }: VisitWeekProps) {
  return (
    <div className={`relative rounded-[28px] p-3 pb-32 sm:p-5 sm:pb-36 lg:pb-38 ${visit?.status === 'CANCELLED' ? 'bg-[#F1EDE4]' : 'bg-[#E6E7D7]'}`}>
      {visit && (
        <p className='flex items-baseline justify-between px-2 pt-1 pb-4 text-[#1C1A17] sm:absolute sm:right-8 sm:bottom-6 sm:block sm:p-0 sm:text-right'>
          <span className='text-[14px] text-[#4E5D41] sm:block'>{COPY.arrival}</span>{' '}
          <span className='text-[20px] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums sm:text-[28px] sm:leading-tight'>{formatTime(visit.time)}</span>
        </p>
      )}

      <ol aria-hidden='true' className='grid grid-cols-7 gap-1 sm:gap-2'>
        {weekOf(visit?.date ?? today).map((date, i) => {
          const day = fromDateKey(date);
          const look = date === visit?.date ? VISIT_DAY[visit.status] : date < today ? 'text-[#1C1A17]/40' : 'bg-[#FBFAF7]/45 text-[#1C1A17]/70';
          return (
            <li
              key={date}
              className={`flex h-24 flex-col items-center justify-between rounded-[14px] py-3 motion-safe:animate-item-in sm:h-32 sm:rounded-[18px] sm:py-4 ${look}`}
              style={startAt(MOTION.week + i * MOTION.dayGap)}
            >
              <span className='text-[12px] sm:text-[14px]'>{date === today ? COPY.today : day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <span className='font-serif text-[32px] leading-none tracking-[-0.02em] tabular-nums sm:text-[48px]'>{day.getDate()}</span>
            </li>
          );
        })}
      </ol>

      <div className={`absolute -bottom-px -left-px max-w-[90%] rounded-tr-[28px] bg-[#FBFAF7] pt-4 pr-6 lg:pt-5 lg:pr-8 ${NOTCH_CURVE}`}>
        <p className='text-[15px] text-[#4E5D41]'>{eyebrow}</p>
        <h2 id='visit-title' className='mt-1 font-serif text-[34px] leading-none tracking-[-0.02em] text-[#1C1A17] italic sm:text-[42px] xl:text-[50px]'>{title}</h2>
      </div>
    </div>
  );
}
