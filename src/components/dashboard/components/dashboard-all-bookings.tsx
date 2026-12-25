import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { splitVisits } from '@/components/visits/utils/visits-utils';
import { BOOKING_STATUS, BOOKING_STEP_COUNT, BOOKINGS_COPY, BOOKINGS_NOTES, MAX_OVERVIEW_BOOKINGS, MAX_ROOM_THUMBS, statusLabel } from '../constants/dashboard-all-bookings-constants';
import { VISITS_ID, VISITS_ROUTE } from '../constants/dashboard-header-constants';
import { useFetchAllBookings, type Booking, type BookingRoom } from '../hooks/use-book-visit';
import { formatTime, fromDateKey, toDateKey } from '../utils/dashboard-calendar-utils';
import { ArrowIcon } from '../utils/dashboard-header-shared-components';

const roomList = new Intl.ListFormat('en-US');

function RoomPhotos({ rooms }: { rooms: BookingRoom[] }) {
  const hidden = rooms.length - MAX_ROOM_THUMBS;
  return (
    <ul aria-hidden='true' className='flex h-32 gap-1.5 md:h-24 md:justify-end'>
      {rooms.slice(0, MAX_ROOM_THUMBS).map(({ imageUrls }, i) => (
        <li key={i} className='relative min-w-0 flex-1 overflow-hidden md:w-20 md:flex-none lg:w-32 rounded-lg bg-[#EAE4D8]'>
          {imageUrls[0] && <img src={imageUrls[0]} alt='' loading='lazy' decoding='async' className='absolute inset-0 size-full object-cover' />}
          {hidden > 0 && i === MAX_ROOM_THUMBS - 1 && (
            <span className='absolute inset-0 grid place-items-center bg-[#1C1A17]/65 text-[17px] font-medium text-[#FBFAF7] tabular-nums'>+{hidden}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

// The status in words, with a short bar per step: olive once done, amber while it's the one being waited for.
function Status({ booking }: { booking: Booking }) {
  const { done } = BOOKING_STATUS[booking.status];
  return (
    <p className='mt-2 flex items-center gap-3 text-[14px] text-[#5F594F]'>
      {done > 0 && (
        <span aria-hidden='true' className='flex gap-1'>
          {Array.from({ length: BOOKING_STEP_COUNT }, (_, i) => (
            <span key={i} className={`h-[3px] w-4 rounded-full ${i < done ? 'bg-[#5E6E4F]' : i === done ? 'bg-[#C9963F]' : 'bg-[#1C1A17]/15'}`} />
          ))}
        </span>
      )}
      {statusLabel(booking)}
    </p>
  );
}

function BookingItem({ booking, thisYear }: { booking: Booking; thisYear: number }) {
  const { date, time, status, rooms } = booking;
  const day = fromDateKey(date);
  const year = day.getFullYear() === thisYear ? undefined : 'numeric';
  const cancelled = status === 'CANCELLED';

  return (
    <li className='border-t border-[#1C1A17]/15 last:border-b'>
      <article className={`grid gap-x-8 gap-y-5 py-6 md:grid-cols-[210px_1fr_auto] md:items-center lg:grid-cols-[260px_1fr_auto] ${cancelled ? '[&_img]:opacity-50 [&_img]:grayscale' : ''}`}>
        <time dateTime={`${date}T${time}`} className='flex items-center gap-4'>
          <span className={`min-w-[1.05em] font-serif text-[64px] leading-[0.85] tracking-[-0.03em] ${cancelled || status === 'COMPLETED' ? 'text-[#7A7368]' : 'text-[#1C1A17]'} ${cancelled ? 'line-through decoration-1' : ''}`}>
            {day.getDate()}
          </span>{' '}
          <span className='text-[14px] leading-normal text-[#5F594F]'>
            <span className='block text-[16px] font-medium tracking-[-0.01em] text-[#1C1A17]'>{day.toLocaleDateString('en-US', { month: 'long', year })}</span>{' '}
            <span className='tabular-nums'>{day.toLocaleDateString('en-US', { weekday: 'short' })}, {formatTime(time)}</span>
          </span>
        </time>
        <div className='min-w-0'>
          <h3 className='line-clamp-2 text-[18px] leading-snug font-medium tracking-[-0.02em] wrap-anywhere text-[#1C1A17]'>{roomList.format(rooms.map(({ name }) => name))}</h3>
          <Status booking={booking} />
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
    <section id={VISITS_ID} aria-labelledby='bookings-title' className='scroll-mt-24 mx-auto max-w-7xl px-4 pb-20 lg:px-8 lg:pb-28'>
      <h2 id='bookings-title' className='text-[28px] leading-[1.05] font-medium tracking-[-0.04em] text-[#1C1A17] lg:text-[34px]'>
        {title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{accent}</em>
      </h2>
      {note && <p className='mt-3 max-w-[60ch] text-[15px] leading-relaxed text-pretty text-[#5F594F]'>{note.text}</p>}

      <div className='mt-8 lg:mt-10'>
        {bookings?.length ? (
          <>
            <ul>
              {shown.map((booking) => (
                <BookingItem key={booking.id} booking={booking} thisYear={thisYear} />
              ))}
            </ul>
            {bookings.length > MAX_OVERVIEW_BOOKINGS && (
              <Link
                to={VISITS_ROUTE}
                className='group mt-8 inline-flex h-11 items-center gap-2.5 rounded-full bg-[#1C1A17] px-5 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3'
              >
                {seeAll}{' '}
                <span className='text-[#FBFAF7]/70 tabular-nums'>{bookings.length}</span>
                <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
              </Link>
            )}
          </>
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
