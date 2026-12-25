import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { roomNames } from '@/components/visits/utils/visits-utils';
import { QUOTES_ROUTE, VISITS_ROUTE } from '../constants/dashboard-header-constants';
import { VISIT_CARD_COPY as COPY } from '../constants/dashboard-visit-card-constants';
import { useFetchAllBookings, type Booking } from '../hooks/use-book-visit';
import { daysBetween, formatTime, fromDateKey, nextVisit, toDateKey } from '../utils/dashboard-calendar-utils';
import { ArrowIcon } from '../utils/dashboard-header-shared-components';
import { VisitStatus } from '../utils/dashboard-visit-shared-components';

const CARD = 'min-h-[204px] rounded-[28px] bg-[#E6E7D7]';
const NOTCH_CURVE = 'before:absolute before:right-0 before:bottom-full before:size-7 before:bg-[radial-gradient(circle_at_0_0,transparent_27.5px,#FBFAF7_28px)] after:absolute after:right-full after:bottom-0 after:size-7 after:bg-[radial-gradient(circle_at_0_0,transparent_27.5px,#FBFAF7_28px)]';
const NOTCH = `absolute -right-px -bottom-px rounded-tl-[28px] bg-[#FBFAF7] pt-2.5 pr-px pb-px pl-2.5 ${NOTCH_CURVE}`;

function dayTitle(date: string, daysAway: number) {
  const day = fromDateKey(date);
  const name = daysAway === 0 ? COPY.today : daysAway === 1 ? COPY.tomorrow : day.toLocaleDateString('en-US', { weekday: 'long' });
  return `${name}, ${day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

interface CardShellProps {
  eyebrow: string;
  title: ReactNode;
  link: { label: string; to: string };
  footer?: ReactNode;
  children: ReactNode;
}

function CardShell({ eyebrow, title, link, footer, children }: CardShellProps) {
  return (
    <section aria-labelledby='visit-card-title' className={`${CARD} relative flex flex-col p-6 max-sm:pb-20 motion-safe:animate-item-in sm:p-7`}>
      <p className='text-[14px] text-[#4E5D41]'>{eyebrow}</p>
      <h2 id='visit-card-title' className='mt-2 font-serif text-[38px] leading-none tracking-[-0.02em] text-[#1C1A17] italic lg:text-[44px]'>{title}</h2>
      {children}
      <div className='mt-auto min-h-10 pt-5 sm:pr-48'>{footer}</div>
      <div className={NOTCH}>
        <Link
          to={link.to}
          className='group flex h-12 items-center gap-2 rounded-full bg-[#4E5D41] px-5 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#1C1A17] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7]'
        >
          {link.label}
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        </Link>
      </div>
    </section>
  );
}

function NextVisitCard({ visit, today }: { visit: Booking; today: string }) {
  const { id, date, time, rooms, status, quoteStatus } = visit;
  const daysAway = daysBetween(today, date);
  const quoteReady = status === 'REQUESTED' && quoteStatus === 'SENT';

  return (
    <CardShell
      eyebrow={daysAway > 1 ? `${COPY.next}, in ${daysAway} days` : COPY.next}
      title={<time dateTime={`${date}T${time}`}>{dayTitle(date, daysAway)}</time>}
      link={quoteReady ? { label: COPY.quote, to: `${QUOTES_ROUTE}/booking/${id}` } : { label: COPY.view, to: VISITS_ROUTE }}
      footer={<VisitStatus booking={visit} />}
    >
      <p className='mt-3 line-clamp-2 text-[16px] leading-snug wrap-anywhere text-[#1C1A17]'>
        <span className='font-medium tabular-nums'>{formatTime(time)}</span>
        <span className='text-[#5F594F]'>, {roomNames(rooms)}</span>
      </p>
    </CardShell>
  );
}

export const DashboardVisitCard = () => {
  const { data: bookings, isPending } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));

  if (isPending) {
    return (
      <div role='status' className={`${CARD} opacity-60 motion-safe:animate-pulse`}>
        <span className='sr-only'>{COPY.loading}</span>
      </div>
    );
  }
  if (!bookings) return null;

  const visit = nextVisit(bookings, today);
  if (visit) return <NextVisitCard visit={visit} today={today} />;

  const { eyebrow, title, body, link } = COPY.none;
  return (
    <CardShell eyebrow={eyebrow} title={title} link={link}>
      <p className='mt-3 max-w-[34ch] text-[16px] leading-relaxed text-pretty text-[#5F594F]'>{body}</p>
    </CardShell>
  );
};
