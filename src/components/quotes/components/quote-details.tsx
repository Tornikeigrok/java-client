import { startAt } from '@/components/dashboard/utils/dashboard-booking-shared-components';
import { formatTime, fromDateKey } from '@/components/dashboard/utils/dashboard-calendar-utils';
import { QUOTE_COPY as COPY, QUOTE_EYEBROW as EYEBROW, QUOTE_MOTION as MOTION } from '../constants/quotes-constants';
import type { Quote } from '../hooks/use-quote';
import { QuoteRoom } from './quote-room';

const SECTION = 'border-[#1C1A17]/15 not-first:border-t not-first:pt-8 motion-safe:animate-item-in';

// What the price is for: the visit, the owner's note and the rooms.
export function QuoteDetails({ quote: { organizerNote, status, bookingStatus, date, time, rooms } }: { quote: Quote }) {
  const note = organizerNote?.trim();
  const cancelled = status === 'DECLINED' || bookingStatus === 'CANCELLED';
  const day = fromDateKey(date);

  return (
    <div className='min-w-0 space-y-8 lg:pt-6'>
      <section aria-labelledby='quote-visit-title' className={SECTION} style={startAt(MOTION.visit)}>
        <h2 id='quote-visit-title' className={EYEBROW}>{COPY.visit}</h2>
        <div className='mt-4 flex items-center gap-4 sm:gap-7'>
          {/* A leaf from the calendar. It turns solid olive once the visit is booked. */}
          <div
            aria-hidden='true'
            className={`grid size-20 shrink-0 content-center justify-items-center rounded-xl transition-colors duration-700 sm:size-24 ${
              cancelled ? 'bg-[#F1EDE4] text-[#7A7368]' : status === 'ACCEPTED' ? 'bg-[#3E4A34] text-[#FBFAF7]' : 'bg-[#E6E7D7] text-[#1C1A17]'
            }`}
          >
            <span className='-mr-[0.2em] text-[12px] font-medium tracking-[0.2em] uppercase sm:text-[13px]'>{day.toLocaleDateString('en-US', { month: 'short' })}</span>
            <span className='font-serif text-[40px] leading-[0.95] tabular-nums sm:text-[48px]'>{day.toLocaleDateString('en-US', { day: '2-digit' })}</span>
          </div>
          <span aria-hidden='true' className='h-18 w-px shrink-0 bg-[#1C1A17]/15 max-sm:hidden' />
          <time
            dateTime={`${date}T${time}`}
            className={`flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 ${cancelled ? 'text-[#7A7368] line-through decoration-1' : 'text-[#1C1A17]'}`}
          >
            <span className='font-serif text-[32px] leading-none tracking-[-0.02em] sm:text-[44px]'>
              {day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>{' '}
            <span className='text-[18px] tracking-[-0.015em] whitespace-nowrap tabular-nums sm:text-[20px]'>{formatTime(time)}</span>
          </time>
        </div>
      </section>

      {note && (
        <section aria-labelledby='quote-note-title' className={SECTION} style={startAt(MOTION.note)}>
          <h2 id='quote-note-title' className={EYEBROW}>{COPY.note}</h2>
          <p className='mt-3 max-w-[56ch] text-[18px] leading-relaxed tracking-[-0.01em] text-pretty whitespace-pre-line wrap-anywhere text-[#1C1A17] lg:text-[20px]'>{note}</p>
        </section>
      )}

      <section aria-labelledby='quote-rooms-title' className={SECTION} style={startAt(MOTION.rooms)}>
        <h2 id='quote-rooms-title' className={EYEBROW}>{COPY.rooms}</h2>
        <ul className='mt-2 divide-y divide-[#1C1A17]/15 border-b border-[#1C1A17]/15'>
          {rooms.map((room, i) => (
            <li key={i}><QuoteRoom room={room} closed={status !== 'SENT'} /></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
