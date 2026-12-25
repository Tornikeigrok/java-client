import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BOOKINGS_COPY } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import { useFetchAllBookings } from '@/components/dashboard/hooks/use-book-visit';
import { CLIP, startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { toDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { ArrowIcon } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { BOOK_LINK, EMPTY_COPY, VISIT_PARAM, VISITS_HEADING, VISITS_MOTION as MOTION } from '../constants/visits-constants';
import { splitVisits } from '../utils/visits-utils';
import { VisitDetails } from './visit-details';
import { VisitIndex } from './visit-index';
import { VisitWeek } from './visit-week';
import { VisitsEmpty } from './visits-section';

export const AllVisits = () => {
  const { data: bookings, isPending, refetch } = useFetchAllBookings();
  const [params] = useSearchParams();
  const [today] = useState(() => toDateKey(new Date()));
  const { title, accent, body } = VISITS_HEADING;
  const { loading, error } = BOOKINGS_COPY;
  const visits = bookings && splitVisits(bookings, today);
  const all = visits ? [...visits.upcoming, ...visits.past] : [];
  const open = all.find(({ id }) => id === Number(params.get(VISIT_PARAM))) ?? all.at(0);

  return (
    <div className='mx-auto grid max-w-7xl gap-x-12 gap-y-9 px-4 pt-10 pb-20 lg:grid-cols-[300px_1fr] lg:px-8 lg:pt-14 xl:grid-cols-[330px_1fr] xl:gap-x-20'>
      <div className='min-w-0 self-start lg:sticky lg:top-24'>
        <h1 id='visits-title' className='text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[54px]'>
          <span className={`${CLIP} pb-[0.12em]`}>
            <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title)}>{title}</span>
          </span>{' '}
          <em className={`${CLIP} -mt-[0.12em] pb-[0.2em] font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]`}>
            <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title + MOTION.titleGap)}>{accent}</span>
          </em>
        </h1>
        <div className='motion-safe:animate-item-in' style={startAt(MOTION.index)}>
          <p className='mt-1 max-w-[34ch] text-[16px] leading-relaxed text-[#5F594F]'>{body}</p>
          <Link
            to={BOOK_LINK.to}
            className='group mt-5 inline-flex items-center gap-2 rounded-sm border-b border-[#5E6E4F]/40 pb-1 text-[15px] font-medium text-[#4E5D41] outline-none transition-colors duration-300 hover:border-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3'
          >
            {BOOK_LINK.label}
            <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
          </Link>
          {visits && open && <VisitIndex {...visits} openId={open.id} />}
        </div>
      </div>

      <div className='min-w-0 motion-safe:animate-item-in' style={startAt(MOTION.details)}>
        {open ? (
          <VisitDetails key={open.id} visit={open} next={visits?.upcoming[0]?.id === open.id} today={today} />
        ) : visits ? (
          <section aria-labelledby='visit-title'>
            <VisitWeek eyebrow={EMPTY_COPY.eyebrow} title={EMPTY_COPY.title} today={today} />
            <p className='mt-5 text-[17px] leading-relaxed text-[#5F594F]'>{EMPTY_COPY.body}</p>
          </section>
        ) : isPending ? (
          <div role='status' className='h-64 rounded-[28px] bg-[#E6E7D7] opacity-60 motion-safe:animate-pulse sm:h-[300px]'>
            <span className='sr-only'>{loading}</span>
          </div>
        ) : (
          <div role='status' className='border-t border-[#1C1A17] py-8'>
            <VisitsEmpty title={error.title} body={error.body} />
            <button
              type='button'
              onClick={() => refetch()}
              className='mt-5 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
            >
              {error.retry}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
