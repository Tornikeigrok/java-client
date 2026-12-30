import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { BOOKING_STATUS } from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import type { BookingRoom } from '@/components/dashboard/hooks/use-book-visit';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { VisitBalance } from './components/visit-balance';
import { QuoteForm } from './components/quote-form';
import { QUOTE_REVIEW_COPY as COPY, QUOTE_REVIEW_META } from './constants/quote-review-constants';
import { useFetchBooking, type BookingReview } from './hooks/use-get-booking';

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='border-t border-[#1C1A17]/15 py-4'>
      <dt className='text-[14px] text-[#6B655B]'>{label}</dt>
      <dd className='mt-1 text-[16px] leading-relaxed wrap-anywhere text-[#1C1A17]'>{children}</dd>
    </div>
  );
}

function Room({ room: { name, imageUrls } }: { room: BookingRoom }) {
  return (
    <li className='border-t border-[#1C1A17]/15 pt-5 pb-10'>
      <h3 className='text-[24px] leading-tight font-medium tracking-[-0.03em] wrap-anywhere text-[#1C1A17]'>{name}</h3>
      <ul className='mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3'>
        {imageUrls.map((url, i) => (
          <li key={url}>
            <a
              href={url}
              target='_blank'
              rel='noreferrer'
              className='block overflow-hidden rounded-xl bg-[#EAE4D8] outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3'
            >
              <img src={url} alt={COPY.photoAlt(name, i + 1)} loading='lazy' decoding='async' className='aspect-[4/3] w-full object-cover' />
              <span className='sr-only'>{COPY.opensInNewTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

function BookingDetails({ booking: { id, firstName, lastName, email, date, time, status, customerNote, businessName, visitAddress, rooms, balance } }: { booking: BookingReview }) {
  return (
    <>
      <header>
        <p className='text-[14px] text-[#6B655B] tabular-nums'>{COPY.booking(id)}</p>
        <h1 className='mt-2 text-[36px] leading-[1.05] font-medium tracking-[-0.04em] wrap-anywhere text-[#1C1A17] lg:text-[48px]'>
          {firstName} {lastName}
        </h1>
      </header>

      <div className='mt-8 grid gap-x-16 gap-y-10 lg:mt-12 lg:grid-cols-[320px_1fr]'>
        <dl className='self-start border-b border-[#1C1A17]/15 lg:sticky lg:top-8'>
          <Detail label={COPY.visit}>
            <time dateTime={`${date}T${time}`}>
              {fromDateKey(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, {formatTime(time)}
            </time>
          </Detail>
          {businessName && <Detail label={COPY.workplace}>{businessName}</Detail>}
          {visitAddress && <Detail label={COPY.address}>{visitAddress}</Detail>}
          <Detail label={COPY.customer}>
            <a href={`mailto:${email}`} className='border-b border-[#1C1A17]/40 pb-0.5 transition-colors hover:border-[#1C1A17]'>{email}</a>
          </Detail>
          <Detail label={COPY.status}>{BOOKING_STATUS[status].label}</Detail>
          <Detail label={COPY.note}>
            <span className='whitespace-pre-line'>{customerNote?.trim() || COPY.noNote}</span>
          </Detail>
        </dl>

        <div className='min-w-0'>
          <section aria-labelledby='rooms-title'>
            <h2 id='rooms-title' className='pb-3 text-[14px] text-[#6B655B]'>
              {COPY.rooms} <span className='tabular-nums'>({rooms.length})</span>
            </h2>
            <ul>
              {rooms.map((room) => (
                <Room key={room.name} room={room} />
              ))}
            </ul>
          </section>
          {status === 'REQUESTED' && <QuoteForm key={id} bookingId={id} email={email} date={date} time={time} />}
          {(status === 'CONFIRMED' || status === 'COMPLETED') && <VisitBalance key={id} bookingId={id} name={firstName} status={status} balance={balance} />}
        </div>
      </div>
    </>
  );
}

// For the owner only: what a customer sent, to price it. The API refuses everyone else.
export const QuoteReview = () => {
  const { bookingId } = useParams();
  const { data: booking, isPending, error, refetch } = useFetchBooking(Number(bookingId));

  return (
    <main className='min-h-screen bg-[#FBFAF7]'>
      <title>{QUOTE_REVIEW_META.title}</title>
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto max-w-6xl px-4 py-10 lg:px-8 lg:py-16'>
        {booking ? (
          <BookingDetails booking={booking} />
        ) : isPending ? (
          <p role='status' className='text-[15px] text-[#5F594F]'>{COPY.loading}</p>
        ) : (
          <div role='alert'>
            <h1 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17]'>{COPY.error.title}</h1>
            <p className='mt-3 text-[15px] leading-relaxed text-[#5F594F]'>{error?.message}</p>
            <button
              type='button'
              onClick={() => refetch()}
              className='mt-5 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
            >
              {COPY.error.retry}
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
