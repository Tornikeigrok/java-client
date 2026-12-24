import { useState } from 'react';
import { BOOKINGS_COPY } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { useFetchAllBookings } from '@/components/dashboard/hooks/use-book-visit';
import { CLIP, startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { toDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { VISITS_HEADING, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { splitVisits } from '../utils/visits-utils';
import { PastVisits } from './past-visits';
import { UpcomingVisits } from './upcoming-visits';
import { VisitsEmpty } from './visits-section';

export const AllVisits = () => {
  const { data: bookings, isPending, refetch } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));
  const { title, accent, body } = VISITS_HEADING;
  const { loading, error } = BOOKINGS_COPY;
  const visits = bookings && splitVisits(bookings, today);

  return (
    <div className='mx-auto max-w-7xl px-4 pt-10 lg:px-8 lg:pt-16'>
      <h1 id='visits-title' className='text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[60px]'>
        <span className={`${CLIP} pb-[0.12em]`}>
          <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title)}>{title}</span>
        </span>{' '}
        <em className={`${CLIP} -mt-[0.12em] pb-[0.2em] font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]`}>
          <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title + MOTION.titleGap)}>{accent}</span>
        </em>
      </h1>
      <p className='mt-3 mb-10 max-w-[58ch] text-[16px] leading-relaxed text-pretty text-[#5F594F] motion-safe:animate-item-in lg:mb-14 lg:text-[17px]' style={startAt(MOTION.title + 2 * MOTION.titleGap)}>
        {body}
      </p>
      {visits ? (
        <>
          <UpcomingVisits visits={visits.upcoming} />
          <PastVisits visits={visits.past} />
        </>
      ) : (
        <div role='status' className='border-t border-[#1C1A17] py-10'>
          {isPending ? (
            <p className='text-[15px] text-[#5F594F]'>{loading}</p>
          ) : (
            <>
              <VisitsEmpty title={error.title} body={error.body} />
              <button
                type='button'
                onClick={() => refetch()}
                className='mt-5 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
              >
                {error.retry}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
