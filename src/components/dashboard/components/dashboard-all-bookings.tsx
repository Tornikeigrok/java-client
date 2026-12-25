import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { QuoteLink } from '@/components/visits/components/quote-link';
import { roomNames, splitVisits } from '@/components/visits/utils/visits-utils';
import { BOOKINGS_COPY, BOOKINGS_NOTES, MAX_OVERVIEW_BOOKINGS, MAX_ROOM_THUMBS } from '../constants/dashboard-all-bookings-constants';
import { VISITS_ID, VISITS_ROUTE } from '../constants/dashboard-header-constants';
import { useFetchAllBookings, type Booking, type BookingRoom } from '../hooks/use-book-visit';
import { formatTime, fromDateKey, toDateKey } from '../utils/dashboard-calendar-utils';
import { ArrowIcon } from '../utils/dashboard-header-shared-components';
import { VisitStatus } from '../utils/dashboard-visit-shared-components';

function RoomPhotos({ rooms }: { rooms: BookingRoom[] }) {
  const hidden = rooms.length - MAX_ROOM_THUMBS;
  return (
    <ul aria-hidden='true' className='flex h-28 gap-1.5 max-md:col-span-2 md:h-20 md:justify-end'>
      {rooms.slice(0, MAX_ROOM_THUMBS).map(({ imageUrls }, i) => (
        <li key={i} className='relative min-w-0 flex-1 overflow-hidden rounded-xl bg-[#EAE4D8] md:w-15 md:flex-none lg:w-23'>
          {imageUrls[0] && <img src={imageUrls[0]} alt='' loading='lazy' decoding='async' className='absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/visit:scale-105' />}
          {hidden > 0 && i === MAX_ROOM_THUMBS - 1 && (
            <span className='absolute inset-0 grid place-items-center bg-[#1C1A17]/65 text-[17px] font-medium text-[#FBFAF7] tabular-nums'>+{hidden}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function BookingItem({ booking, thisYear }: { booking: Booking; thisYear: number }) {
  const { date, time, status, quoteStatus, rooms } = booking;
  const day = fromDateKey(date);
  const year = day.getFullYear() === thisYear ? undefined : 'numeric';
  const cancelled = status === 'CANCELLED';

  return (
    <li className='border-t border-[#1C1A17]/15 last:border-b'>
      <article className={`group/visit grid grid-cols-[72px_1fr] items-center gap-x-5 gap-y-4 py-5 md:grid-cols-[88px_1fr_160px_192px] md:gap-x-6 lg:grid-cols-[104px_1fr_200px_288px] ${cancelled ? '[&_img]:opacity-50 [&_img]:grayscale' : ''}`}>
        <time dateTime={`${date}T${time}`} className='self-stretch border-r border-[#1C1A17]/15'>
          <span className='block text-[14px] font-medium text-[#5E6E4F]'>{day.toLocaleDateString('en-US', { month: 'short', year })}</span>{' '}
          <span className={`mt-1 block font-serif text-[52px] leading-[0.9] tracking-[-0.03em] tabular-nums ${cancelled || status === 'COMPLETED' ? 'text-[#7A7368]' : 'text-[#1C1A17]'} ${cancelled ? 'line-through decoration-1' : ''}`}>
            {day.getDate()}
          </span>
        </time>
        <div className='min-w-0'>
          <h3 className='line-clamp-2 text-[19px] leading-snug font-medium tracking-[-0.02em] wrap-anywhere text-[#1C1A17]'>{roomNames(rooms)}</h3>
          <p className='mt-1 text-[15px] text-[#5F594F] tabular-nums'>{day.toLocaleDateString('en-US', { weekday: 'long' })}, {formatTime(time)}</p>
        </div>
        <div className='flex flex-col items-start gap-3 max-md:col-start-2'>
          <VisitStatus booking={booking} />
          {status === 'REQUESTED' && quoteStatus === 'SENT' && <QuoteLink visit={booking} size='small' />}
        </div>
        <RoomPhotos rooms={rooms} />
      </article>
    </li>
  );
}

function BookingsMessage({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div role='status' className='border-y border-[#1C1A17]/15 py-8'>
      <h3 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17]'>{title}</h3>
      <p className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{body}</p>
      {children}
    </div>
  );
}

export const DashboardAllBookings = () => {
  const { data: bookings, isPending, refetch } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));
  const thisYear = Number(today.slice(0, 4));
  const { title, accent, seeAll, loading, empty, error } = BOOKINGS_COPY;
  const { upcoming, past } = splitVisits(bookings ?? [], today);
  // Soonest first. Past visits only fill the places upcoming ones leave free.
  const shown = [...upcoming, ...past].slice(0, MAX_OVERVIEW_BOOKINGS);
  const note = BOOKINGS_NOTES.find(({ status }) => bookings?.some((booking) => booking.status === status));

  return (
    <section id={VISITS_ID} aria-labelledby='bookings-title' className='scroll-mt-24 mx-auto max-w-7xl px-4 pb-14 lg:px-8 lg:pb-20'>
      <div className='flex flex-wrap items-end justify-between gap-x-8 gap-y-4'>
        <h2 id='bookings-title' className='text-[30px] leading-[1.05] font-medium tracking-[-0.04em] text-[#1C1A17] lg:text-[40px]'>
          {title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{accent}</em>
        </h2>
        {!!bookings?.length && (
          <Link
            to={VISITS_ROUTE}
            className='group inline-flex items-center gap-2 rounded-sm border-b border-[#5E6E4F]/40 pb-1 text-[15px] font-medium text-[#4E5D41] outline-none transition-colors duration-300 hover:border-[#4E5D41] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3'
          >
            {seeAll}{' '}
            <span className='font-normal text-[#6B655B] tabular-nums'>{bookings.length}</span>
            <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
          </Link>
        )}
      </div>
      {note && <p className='mt-3 max-w-[60ch] text-[15px] leading-relaxed text-pretty text-[#5F594F]'>{note.text}</p>}

      <div className='mt-6 lg:mt-8'>
        {bookings?.length ? (
          <ul>
            {shown.map((booking) => (
              <BookingItem key={booking.id} booking={booking} thisYear={thisYear} />
            ))}
          </ul>
        ) : bookings ? (
          <BookingsMessage {...empty} />
        ) : isPending ? (
          <p role='status' className='border-y border-[#1C1A17]/15 py-8 text-[15px] text-[#5F594F]'>{loading}</p>
        ) : (
          <BookingsMessage title={error.title} body={error.body}>
            <button
              type='button'
              onClick={() => refetch()}
              className='mt-5 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
            >
              {error.retry}
            </button>
          </BookingsMessage>
        )}
      </div>
    </section>
  );
};
