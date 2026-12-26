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
    <div className='mx-auto max-w-7xl px-4 pt-10 pb-20 lg:px-8 lg:pt-14'>
      <header className='relative flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-8 lg:pb-9'>
        <div className='min-w-0'>
          <h1 id='visits-title' className='text-[48px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[64px]'>
            <span className={`${CLIP} pb-[0.12em]`}>
              <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title)}>{title}</span>
            </span>{' '}
            <em className={`${CLIP} pb-[0.12em] font-serif text-[1.06em] font-normal tracking-[-0.015em] text-[#5E6E4F]`}>
              <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title + MOTION.titleGap)}>{accent}</span>
            </em>
          </h1>
          <p className='mt-1.5 text-[16px] leading-relaxed text-[#5F594F] motion-safe:animate-item-in' style={startAt(MOTION.index)}>{body}</p>
        </div>
        <Link
          to={BOOK_LINK.to}
          className='group inline-flex h-12 items-center gap-2.5 rounded-full bg-[#4E5D41] px-6 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7] motion-safe:animate-item-in'
          style={startAt(MOTION.index)}
        >
          {BOOK_LINK.label}
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        </Link>
        <span aria-hidden='true' className='absolute inset-x-0 bottom-0 h-px origin-left bg-[#1C1A17]/20 motion-safe:animate-rule-x' />
      </header>

      <div className={`mt-9 grid gap-y-10 lg:mt-11 ${open ? 'lg:grid-cols-[280px_1fr] xl:grid-cols-[330px_1fr]' : ''}`}>
        {visits && open && (
          <div className='min-w-0 self-start motion-safe:animate-item-in lg:sticky lg:top-24 lg:pr-9' style={startAt(MOTION.index)}>
            <VisitIndex {...visits} openId={open.id} />
          </div>
        )}

        <div className={`min-w-0 motion-safe:animate-item-in ${open ? 'lg:border-l lg:border-[#1C1A17]/15 lg:pl-10 xl:pl-14' : ''}`} style={startAt(MOTION.details)}>
          {open ? (
            <VisitDetails key={open.id} visit={open} next={visits?.upcoming[0]?.id === open.id} today={today} />
          ) : visits ? (
            <section aria-labelledby='visit-title'>
              <p className='text-[16px] font-medium text-[#4E5D41]'>{EMPTY_COPY.eyebrow}</p>
              <h2 id='visit-title' className='mt-2 border-b border-[#1C1A17] pb-6 font-serif text-[46px] leading-none tracking-[-0.025em] text-[#1C1A17] italic sm:pb-8 sm:text-[60px] xl:text-[76px]'>{EMPTY_COPY.title}</h2>
              <p className='mt-6 max-w-[46ch] text-[17px] leading-relaxed text-[#5F594F]'>{EMPTY_COPY.body}</p>
            </section>
          ) : isPending ? (
            <div role='status' className='h-64 rounded-[20px] bg-[#F1EDE4] opacity-60 motion-safe:animate-pulse sm:h-[300px]'>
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
    </div>
  );
};
