import { Link } from 'react-router';
import { statusLabel } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { INDEX_COPY as COPY, VISIT_PARAM } from '../constants/visits-constants';
import { roomNames } from '../utils/visits-utils';

function IndexItem({ visit, open }: { visit: Booking; open: boolean }) {
  const { id, date, status, rooms } = visit;
  const day = fromDateKey(date);

  return (
    <li className='max-lg:w-64 max-lg:shrink-0'>
      <Link
        to={{ search: `?${VISIT_PARAM}=${id}` }}
        replace
        aria-current={open || undefined}
        className='group/item flex items-center gap-4 rounded-[20px] p-2 outline-none transition-colors duration-300 hover:bg-[#1C1A17]/[0.04] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-inset aria-[current=true]:bg-[#E6E7D7]'
      >
        <time
          dateTime={date}
          className='grid size-15 shrink-0 content-center justify-items-center rounded-[14px] bg-[#F1EDE4] text-[#1C1A17] transition-colors duration-300 group-aria-[current=true]/item:bg-[#4E5D41] group-aria-[current=true]/item:text-[#FBFAF7]'
        >
          <span className='-mr-[0.14em] text-[11px] font-medium tracking-[0.14em] uppercase'>{day.toLocaleDateString('en-US', { month: 'short' })}</span>{' '}
          <span className={`font-serif text-[30px] leading-[0.95] tabular-nums ${status === 'CANCELLED' ? 'line-through decoration-1' : ''}`}>{day.getDate()}</span>
        </time>{' '}
        <span className='min-w-0'>
          <span className='block truncate text-[16px] font-medium tracking-[-0.015em] text-[#1C1A17]'>{roomNames(rooms)}</span>{' '}
          <span className='mt-0.5 block text-[14px] text-[#5F594F]'>{statusLabel(visit)}</span>
        </span>
      </Link>
    </li>
  );
}

function IndexGroup({ id, title, empty, visits, openId }: { id: string; title: string; empty: string; visits: Booking[]; openId: number }) {
  return (
    <section aria-labelledby={id} className='mt-7'>
      <h2 id={id} className='border-b border-[#1C1A17]/15 pb-2.5 text-[14px] text-[#6B655B]'>{title}</h2>
      {visits.length ? (
        <ul className='mt-2 flex gap-1 max-lg:overflow-x-auto lg:-mx-2 lg:flex-col'>
          {visits.map((visit) => <IndexItem key={visit.id} visit={visit} open={visit.id === openId} />)}
        </ul>
      ) : (
        <p className='mt-3 text-[15px] text-[#6B655B]'>{empty}</p>
      )}
    </section>
  );
}

export const VisitIndex = ({ upcoming, past, openId }: { upcoming: Booking[]; past: Booking[]; openId: number }) => (
  <nav aria-label={COPY.label} className='lg:-mx-2 lg:max-h-[calc(100dvh-24rem)] lg:min-h-56 lg:overflow-y-auto lg:px-2 lg:[scrollbar-width:thin]'>
    <IndexGroup id='upcoming-title' {...COPY.upcoming} visits={upcoming} openId={openId} />
    <IndexGroup id='past-title' {...COPY.past} visits={past} openId={openId} />
  </nav>
);
