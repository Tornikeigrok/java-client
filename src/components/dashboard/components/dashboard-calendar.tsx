import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useMe } from '@/components/auth/hooks/use-login';
import { splitVisits } from '@/components/visits/utils/visits-utils';
import { ADD_ADDRESS_ROUTE } from '../constants/dashboard-address-constants';
import { CALENDAR_COPY, DAY_PARTS, MAX_DAY_DOTS, VERIFY_EMAIL_ROUTE, WEEKDAYS } from '../constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, CALENDAR_ID, VISITS_ROUTE } from '../constants/dashboard-header-constants';
import { useAvailability, type DayAvailability, type Slot } from '../hooks/use-availability';
import { useFetchAllBookings } from '../hooks/use-book-visit';
import { bookingBlocker, hasMaxRequests, type BookingBlocker } from '../utils/dashboard-booking-gate-utils';
import { formatTime, fromDateKey, minutesOf, monthOf, monthStart, toDateKey, upcoming, weeksOf } from '../utils/dashboard-calendar-utils';
import { ArrowIcon, ChevronIcon } from '../utils/dashboard-header-shared-components';

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7]';
const PANEL_ACTION = 'flex h-13 w-full items-center justify-center gap-2.5 rounded-full px-5 text-[16px]';
const BLOCKER_LINKS: Record<BookingBlocker, { label: string; to: string }> = {
  email: { label: CALENDAR_COPY.verify, to: VERIFY_EMAIL_ROUTE },
  address: { label: CALENDAR_COPY.address, to: ADD_ADDRESS_ROUTE },
  requests: { label: CALENDAR_COPY.requests, to: VISITS_ROUTE },
};
const openTimes = (count: number) => `${count} open ${count === 1 ? 'time' : 'times'}`;

function MonthButton({ label, onClick, disabled, className }: { label: string; onClick: () => void; disabled: boolean; className: string }) {
  return (
    <button
      type='button'
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-10 cursor-pointer place-items-center rounded-full text-[#1C1A17] transition-colors hover:bg-[#1C1A17]/[0.05] disabled:cursor-default disabled:bg-transparent disabled:text-[#1C1A17]/25 ${FOCUS}`}
    >
      <ChevronIcon className={`size-4 ${className}`} />
    </button>
  );
}

const VisitMark = () => <span className='h-1 w-3 rounded-full bg-[#C9963F]' />;

function DayFace({ date, openCount = 0, hasVisit }: { date: string; openCount?: number; hasVisit: boolean }) {
  return (
    <>
      <span className='grid size-7 place-items-center rounded-full text-[16px] leading-none tracking-[-0.02em] tabular-nums group-aria-[current=date]/day:ring-1 group-aria-[current=date]/day:ring-current sm:text-[18px]'>
        {Number(date.slice(8))}
      </span>
      <span aria-hidden='true' className='flex h-1 items-center gap-[3px]'>
        {Array.from({ length: Math.min(openCount, MAX_DAY_DOTS) }, (_, i) => (
          <span key={i} className='size-1 rounded-full bg-[#5E6E4F] group-aria-pressed/open:bg-[#FBFAF7]' />
        ))}
        {hasVisit && <VisitMark />}
      </span>
    </>
  );
}

const DAY_FACE = 'mx-auto flex size-full max-w-20 flex-col items-center justify-center gap-1 rounded-2xl';

function OpenDay({ day, selected, hasVisit, onSelect }: { day: DayAvailability; selected: boolean; hasVisit: boolean; onSelect: () => void }) {
  const label = fromDateKey(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <button
      type='button'
      aria-pressed={selected}
      aria-label={`${label}, ${openTimes(day.slots.length)}${hasVisit ? `, ${CALENDAR_COPY.legendVisit}` : ''}`}
      onClick={onSelect}
      className={`group/open cursor-pointer font-medium transition-colors duration-300 ${DAY_FACE} ${FOCUS} ${selected ? 'bg-[#4E5D41] text-[#FBFAF7]' : 'text-[#1C1A17] hover:bg-[#E6E7D7]'}`}
    >
      <DayFace date={day.date} openCount={day.slots.length} hasVisit={hasVisit} />
    </button>
  );
}

function Month({ month, days, visitDates, today, selected, onSelect }: { month: number; days: DayAvailability[]; visitDates: Set<string>; today: string; selected?: string; onSelect: (date: string) => void }) {
  const byDate = new Map(days.map((day) => [day.date, day]));

  return (
    <table aria-labelledby='calendar-month' className='w-full table-fixed border-collapse'>
      <thead>
        <tr>
          {WEEKDAYS.map((name) => (
            <th key={name} scope='col' className='pb-3 text-center text-[13px] font-normal text-[#6B655B] sm:text-[14px]'>
              <abbr title={name} className='no-underline'>{name.slice(0, 3)}</abbr>
            </th>
          ))}
        </tr>
      </thead>
      {/* Keyed by month, so a new month replays the entrance. */}
      <tbody key={month} className='motion-safe:animate-item-in'>
        {weeksOf(month).map((week, i) => (
          <tr key={i} className='border-t border-[#1C1A17]/12'>
            {week.map((date, weekday) => {
              const day = date ? byDate.get(date) : undefined;
              const hasVisit = !!date && visitDates.has(date);
              return (
                <td key={weekday} aria-current={date === today ? 'date' : undefined} className='group/day h-15 p-0.5 sm:h-[68px] sm:p-1'>
                  {day ? (
                    <OpenDay day={day} selected={day.date === selected} hasVisit={hasVisit} onSelect={() => onSelect(day.date)} />
                  ) : (
                    date && (
                      <div className={`${DAY_FACE} ${hasVisit ? 'text-[#1C1A17]' : date < today ? 'text-[#1C1A17]/30' : 'text-[#1C1A17]/50'}`}>
                        <DayFace date={date} hasVisit={hasVisit} />
                        {hasVisit && <span className='sr-only'>{CALENDAR_COPY.legendVisit}</span>}
                      </div>
                    )
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TimePicker({ slots, picked, onPick }: { slots: Slot[]; picked?: Slot; onPick: (id: number) => void }) {
  return DAY_PARTS.map((part, i) => {
    const from = DAY_PARTS[i - 1]?.until ?? 0;
    const inPart = slots.filter(({ time }) => minutesOf(time) >= from * 60 && minutesOf(time) < part.until * 60);
    if (!inPart.length) return null;
    return (
      <div key={part.name} role='group' aria-label={part.name} className='mt-5'>
        <p aria-hidden='true' className='mb-2 text-[14px] text-[#6B655B]'>{part.name}</p>
        <div className='grid grid-cols-2 gap-2'>
          {inPart.map((slot) => {
            const on = slot.id === picked?.id;
            return (
              <button
                key={slot.id}
                type='button'
                aria-pressed={on}
                onClick={() => onPick(slot.id)}
                className={`h-12 cursor-pointer rounded-full border px-4 text-[16px] font-medium last:odd:col-span-2 tabular-nums transition-colors duration-300 ${FOCUS} ${
                  on ? 'border-[#5E6E4F] bg-[#5E6E4F] text-[#FBFAF7]' : 'border-[#1C1A17]/20 text-[#1C1A17] hover:border-[#5E6E4F] hover:bg-[#E6E7D7]'
                }`}
              >
                {formatTime(slot.time)}
              </button>
            );
          })}
        </div>
      </div>
    );
  });
}

type CalendarAction = (day: DayAvailability, picked?: Slot) => ReactNode;

function DayPanel({ day, isNext, picked, onPick, action }: { day: DayAvailability; isNext: boolean; picked?: Slot; onPick: (id: number) => void; action: CalendarAction }) {
  const date = fromDateKey(day.date);

  return (
    <>
      <div role='status' key={day.date} className='motion-safe:animate-item-in'>
        <p className='text-[14px] text-[#5E6E4F]'>{isNext ? CALENDAR_COPY.next : CALENDAR_COPY.chosen}</p>
        <h3 className='mt-2 font-serif text-[36px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17] italic'>
          {date.toLocaleDateString('en-US', { weekday: 'long' })}, {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
        </h3>
        <p className='mt-2 text-[15px] text-[#5F594F]'>{openTimes(day.slots.length)}</p>
      </div>

      <TimePicker slots={day.slots} picked={picked} onPick={onPick} />

      <div className='mt-6'>
        {action(day, picked) ?? <p className={`${PANEL_ACTION} bg-[#1C1A17]/[0.05] text-[#6B655B]`}>{CALENDAR_COPY.pickTime}</p>}
      </div>
    </>
  );
}

function PanelMessage({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div role='status' className='my-auto'>
      <h3 className='font-serif text-[34px] leading-[1.02] tracking-[-0.015em] text-[#1C1A17]'>{title}</h3>
      <p className='mt-3 text-[15px] leading-relaxed text-[#4A463F]'>{body}</p>
      {children}
    </div>
  );
}

// Open visit days by month, with the chosen day's times beside them. Starts on the next opening.
export function VisitCalendar({ action }: { action: CalendarAction }) {
  const { data, isPending, isError, refetch } = useAvailability();
  const { data: bookings } = useFetchAllBookings();
  const [now] = useState(() => new Date());
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [chosenSlot, setChosenSlot] = useState<number | null>(null);
  const [chosenMonth, setChosenMonth] = useState<number | null>(null);

  const today = toDateKey(now);
  const days = upcoming(data ?? [], now);
  const visitDates = new Set(splitVisits(bookings ?? [], today).upcoming.map(({ date }) => date));

  // Looked up in the latest data on every render: if someone else takes the day or time, the choice falls away with it.
  const day = days.find(({ date }) => date === chosenDate) ?? days.at(0);
  const slot = day?.slots.find(({ id }) => id === chosenSlot);

  const firstMonth = monthOf(today);
  const lastMonth = monthOf(days.at(-1)?.date ?? today);
  const month = Math.min(chosenMonth ?? monthOf(day?.date ?? today), lastMonth);

  const chooseDay = (date: string) => {
    setChosenDate(date);
    setChosenSlot(null);
    setChosenMonth(monthOf(date));
  };

  return (
    <div className='mt-6 grid gap-10 border-y border-[#1C1A17]/15 py-6 lg:mt-8 lg:grid-cols-[1fr_360px] lg:gap-10 lg:py-8 xl:grid-cols-[1fr_400px]'>
      <div className='min-w-0'>
        <div className='mb-4 flex items-center justify-between'>
          <p id='calendar-month' aria-live='polite' className='text-[22px] font-medium tracking-[-0.025em] text-[#1C1A17]'>
            {monthStart(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <div className='flex gap-1'>
            <MonthButton label='Previous month' onClick={() => setChosenMonth(month - 1)} disabled={month <= firstMonth} className='rotate-90' />
            <MonthButton label='Next month' onClick={() => setChosenMonth(month + 1)} disabled={month >= lastMonth} className='-rotate-90' />
          </div>
        </div>

        <Month month={month} days={days} visitDates={visitDates} today={today} selected={day?.date} onSelect={chooseDay} />

        <div className='flex gap-6 border-t border-[#1C1A17]/12 pt-4 text-[14px] text-[#6B655B]'>
          {days.length > 0 && (
            <p className='flex items-center gap-2'>
              <span aria-hidden='true' className='size-1.5 rounded-full bg-[#5E6E4F]' />
              <span>{CALENDAR_COPY.legend}</span>
            </p>
          )}
          {visitDates.size > 0 && (
            <p className='flex items-center gap-2'>
              <VisitMark />
              <span>{CALENDAR_COPY.legendVisit}</span>
            </p>
          )}
        </div>
      </div>

      <div className='flex min-h-[420px] flex-col max-lg:border-t max-lg:border-[#1C1A17]/15 max-lg:pt-8 lg:border-l lg:border-[#1C1A17]/15 lg:pl-10'>
        {day ? (
          <DayPanel day={day} isNext={day === days[0]} picked={slot} onPick={setChosenSlot} action={action} />
        ) : isPending ? (
          <p role='status' className='my-auto text-[15px] text-[#6B655B]'>{CALENDAR_COPY.loading}</p>
        ) : isError ? (
          <PanelMessage title={CALENDAR_COPY.error.title} body={CALENDAR_COPY.error.body}>
            <button
              type='button'
              onClick={() => refetch()}
              className='mt-5 cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
            >
              {CALENDAR_COPY.error.retry}
            </button>
          </PanelMessage>
        ) : (
          <PanelMessage {...CALENDAR_COPY.empty} />
        )}
      </div>
    </div>
  );
}

export const DashboardCalendar = () => {
  const { data: user } = useMe();
  const { data: bookings } = useFetchAllBookings();
  const [today] = useState(() => toDateKey(new Date()));
  const blocker = user ? bookingBlocker(user, hasMaxRequests(bookings ?? [], today)) : 'email';

  return (
    <section id={CALENDAR_ID} aria-labelledby='calendar-title' className='scroll-mt-4 mx-auto max-w-7xl px-4 pt-14 pb-16 lg:px-8 lg:pt-16 lg:pb-20'>
      <h2 id='calendar-title' className='text-[30px] leading-[1.05] font-medium tracking-[-0.04em] text-[#1C1A17] lg:text-[40px]'>
        {CALENDAR_COPY.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{CALENDAR_COPY.accent}</em>
      </h2>

      <VisitCalendar
        action={(_, picked) => {
          const link = blocker
            ? BLOCKER_LINKS[blocker]
            : picked && { label: `${CALENDAR_COPY.book} ${formatTime(picked.time)}`, to: `${BOOK_VISIT_ROUTE}?slot=${picked.id}` };
          return link && (
            <>
              {blocker === 'requests' && <p className='mb-4 text-[15px] leading-relaxed text-pretty text-[#5F594F]'>{CALENDAR_COPY.requestsNote}</p>}
              <Link
                to={link.to}
                className={`group ${PANEL_ACTION} bg-[#1C1A17] font-medium text-[#FBFAF7] transition-colors duration-300 hover:bg-[#4E5D41] ${FOCUS}`}
              >
                {link.label}
                <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
              </Link>
            </>
          );
        }}
      />
    </section>
  );
};
