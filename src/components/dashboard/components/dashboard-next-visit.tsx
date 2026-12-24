import { useState } from 'react';
import { Link } from 'react-router';
import { BOOKING_STATUS } from '../constants/dashboard-all-bookings-constants';
import { CALENDAR_ID, DASHBOARD_HOME_ROUTE, NEXT_VISIT_COPY as COPY, VISITS_ID } from '../constants/dashboard-header-constants';
import { useFetchAllBookings } from '../hooks/use-book-visit';
import { fromDateKey, nextVisit, toDateKey } from '../utils/dashboard-calendar-utils';
import { CalendarIcon } from '../utils/dashboard-header-shared-components';

const PILL = 'inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium whitespace-nowrap text-[#1C1A17] outline-none transition-colors duration-300 hover:bg-[#1C1A17]/[0.05] focus-visible:ring-2 focus-visible:ring-[#5E6E4F]/40 motion-safe:animate-item-in';

// The customer's soonest visit, or a way to the calendar when there is none.
export const DashboardNextVisit = () => {
  const { data: bookings, isPending } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));

  if (isPending) return null;

  const visit = nextVisit(bookings ?? [], today);

  return (
    <>
      <Link to={{ pathname: DASHBOARD_HOME_ROUTE, hash: visit ? VISITS_ID : CALENDAR_ID }} className={PILL}>
        {visit ? (
          <>
            <span aria-hidden='true' className={`size-2 rounded-full ${visit.status === 'CONFIRMED' ? 'bg-[#5E6E4F]' : 'bg-[#C9963F]'}`} />
            <span className='font-normal text-[#6B655B] max-xl:sr-only'>{COPY.label}</span>{' '}
            <time dateTime={visit.date}>
              {visit.date === today ? COPY.today : fromDateKey(visit.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </time>
            <span className='sr-only'>, {BOOKING_STATUS[visit.status].label}</span>
          </>
        ) : (
          <>
            <CalendarIcon className='size-4 text-[#5E6E4F]' />
            {COPY.none}
          </>
        )}
      </Link>
      <span aria-hidden='true' className='h-5 w-px bg-[#E6E1D8]' />
    </>
  );
};
