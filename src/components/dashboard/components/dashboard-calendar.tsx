import { useState, type ReactNode } from 'react';
import { useMe } from '@/components/auth/hooks/use-login';
import { ArrowPillLink } from '@/components/landing/utils/arrow-pill-link';
import { CALENDAR_COPY, DAY_PARTS, VERIFY_EMAIL_ROUTE, WEEKDAYS } from '../constants/dashboard-calendar-constants';
import { BOOK_VISIT_ROUTE, CALENDAR_ID } from '../constants/dashboard-header-constants';
import { useAvailability, type DayAvailability, type Slot } from '../hooks/use-availability';
import { formatTime, fromDateKey, minutesOf, monthOf, monthStart, toDateKey, upcoming, weeksOf } from '../utils/dashboard-calendar-utils';
import { ChevronIcon } from '../utils/dashboard-header-shared-components';

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBFAF7]';
const openTimes = (count: number) => `${count} open ${count === 1 ? 'time' : 'times'}`;

// Turns a time into its place along a day's line, from the earliest opening on the calendar (0%) to the latest (100%).
function timeScale(days: DayAvailability[]) {
  const all = days.flatMap((day) => day.slots.map((slot) => minutesOf(slot.time)));
  const first = Math.min(...all);
  const span = Math.max(...all) - first;
  return (time: string) => (span ? ((minutesOf(time) - first) / span) * 100 : 50);
}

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

// A day with openings: its number over a thin line of the day, marked where each open time falls.
function OpenDay({ day, selected, place, onSelect }: { day: DayAvailability; selected: boolean; place: (time: string) => number; onSelect: () => void }) {
  const date = fromDateKey(day.date);
  return (
    <button
      type='button'
      aria-pressed={selected}
      aria-label={`${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${openTimes(day.slots.length)}`}
      onClick={onSelect}
      className={`flex size-full cursor-pointer flex-col justify-between rounded-xl p-2 text-left transition-colors duration-300 sm:p-3 ${FOCUS} ${
        selected ? 'bg-[#5E6E4F] text-[#FBFAF7]' : 'text-[#1C1A17] hover:bg-[#E6E7D7]'
      }`}
    >
      <span className='text-[16px] leading-none font-medium tracking-[-0.02em] tabular-nums sm:text-[19px]'>{date.getDate()}</span>
      <span aria-hidden='true' className={`relative mx-px block h-2.5 border-b ${selected ? 'border-[#FBFAF7]/35' : 'border-[#5E6E4F]/25'}`}>
        {day.slots.map((slot) => (
          <span
            key={slot.id}
            className={`absolute bottom-0 h-full w-0.5 -translate-x-1/2 rounded-t-full ${selected ? 'bg-[#FBFAF7]' : 'bg-[#5E6E4F]'}`}
            style={{ left: `${place(slot.time)}%` }}
          />
        ))}
      </span>
    </button>
  );
}

function Month({ month, days, today, selected, onSelect }: { month: number; days: DayAvailability[]; today: string; selected?: string; onSelect: (date: string) => void }) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const place = timeScale(days);

  return (
    <table aria-labelledby='calendar-month' className='w-full table-fixed border-collapse'>
      <thead>
        <tr>
          {WEEKDAYS.map((name) => (
            <th key={name} scope='col' className='pb-3 pl-2.5 text-left text-[12px] font-normal text-[#7A7368] sm:pl-4 sm:text-[13px]'>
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
              return (
                // Today carries a small dot in its corner, whether or not it has openings.
                <td
                  key={weekday}
                  aria-current={date === today ? 'date' : undefined}
                  className='relative h-16 p-0.5 align-top after:pointer-events-none after:absolute after:top-1.5 after:right-1 after:size-1 sm:after:size-1.5 after:rounded-full after:bg-[#8FA67A] not-aria-[current=date]:after:hidden sm:h-[84px] sm:p-1 sm:after:top-4 sm:after:right-4'
                >
                  {day ? (
                    <OpenDay day={day} selected={day.date === selected} place={place} onSelect={() => onSelect(day.date)} />
                  ) : (
                    date && (
                      <span className={`block p-2 text-[16px] leading-none tracking-[-0.02em] tabular-nums sm:p-3 sm:text-[19px] ${date < today ? 'text-[#1C1A17]/25' : 'text-[#1C1A17]/45'}`}>
                        {Number(date.slice(8))}
                      </span>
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
      <div key={part.name} role='group' aria-label={part.name} className='border-t border-[#1C1A17]/12 py-4 sm:grid sm:grid-cols-[96px_1fr] lg:block xl:grid'>
        <p aria-hidden='true' className='text-[14px] text-[#6B655B] max-sm:mb-3 sm:pt-2 lg:mb-3 lg:pt-0 xl:mb-0 xl:pt-2'>{part.name}</p>
        <div className='flex flex-wrap gap-2'>
          {inPart.map((slot) => {
            const on = slot.id === picked?.id;
            return (
              <button
                key={slot.id}
                type='button'
                aria-pressed={on}
                onClick={() => onPick(slot.id)}
                className={`h-10 cursor-pointer rounded-full border px-4 text-[14px] tabular-nums transition-colors duration-300 ${FOCUS} ${
                  on ? 'border-[#5E6E4F] bg-[#5E6E4F] text-[#FBFAF7]' : 'border-[#1C1A17]/20 text-[#1C1A17] hover:border-[#5E6E4F] hover:bg-[#FBFAF7]'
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

function DayPanel({ day, isNext, picked, onPick, verified }: { day: DayAvailability; isNext: boolean; picked?: Slot; onPick: (id: number) => void; verified: boolean }) {
  const date = fromDateKey(day.date);
  return (
    <>
      <div role='status' key={day.date} className='motion-safe:animate-item-in'>
        <p className='text-[14px] text-[#5E6E4F]'>{isNext ? CALENDAR_COPY.next : CALENDAR_COPY.chosen}</p>
        <h3 className='mt-3 font-serif text-[40px] leading-[0.98] tracking-[-0.015em] text-[#1C1A17] lg:text-[46px]'>
          {date.toLocaleDateString('en-US', { weekday: 'long' })},
          <br />
          {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
        </h3>
        <p className='mt-3 text-[15px] text-[#4A463F]'>{openTimes(day.slots.length)}</p>
      </div>

      <div className='mt-6'>
        <TimePicker slots={day.slots} picked={picked} onPick={onPick} />
      </div>

      {/* Fixed height, so picking a time never moves the panel. */}
      <div className='mt-auto flex h-16 items-end'>
        {!verified ? (
          <ArrowPillLink to={VERIFY_EMAIL_ROUTE}>{CALENDAR_COPY.verify}</ArrowPillLink>
        ) : picked ? (
          <ArrowPillLink to={`${BOOK_VISIT_ROUTE}?slot=${picked.id}`}>
            {CALENDAR_COPY.book} {formatTime(picked.time)}
          </ArrowPillLink>
        ) : (
          <p className='pb-3 text-[14px] text-[#6B655B]'>{CALENDAR_COPY.pickTime}</p>
        )}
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
export const DashboardCalendar = () => {
  const { data: user } = useMe();
  const { data, isPending, isError, refetch } = useAvailability();
  const [now] = useState(() => new Date());
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [chosenSlot, setChosenSlot] = useState<number | null>(null);
  const [chosenMonth, setChosenMonth] = useState<number | null>(null);

  const today = toDateKey(now);
  const days = upcoming(data ?? [], now);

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
    <section id={CALENDAR_ID} aria-labelledby='calendar-title' className='scroll-mt-4 mx-auto max-w-7xl px-4 pt-14 pb-20 lg:px-8 lg:pt-20 lg:pb-28'>
      <h2 id='calendar-title' className='text-[28px] leading-[1.05] font-medium tracking-[-0.04em] text-[#1C1A17] lg:text-[34px]'>
        {CALENDAR_COPY.title} <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{CALENDAR_COPY.accent}</em>
      </h2>

      <div className='mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[1fr_360px] lg:gap-12 xl:grid-cols-[1fr_400px]'>
        <div className='min-w-0'>
          <div className='mb-6 flex items-center justify-between'>
            <p id='calendar-month' aria-live='polite' className='pl-2.5 text-[20px] font-medium tracking-[-0.02em] text-[#1C1A17] sm:pl-4'>
              {monthStart(month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <div className='flex gap-1'>
              <MonthButton label='Previous month' onClick={() => setChosenMonth(month - 1)} disabled={month <= firstMonth} className='rotate-90' />
              <MonthButton label='Next month' onClick={() => setChosenMonth(month + 1)} disabled={month >= lastMonth} className='-rotate-90' />
            </div>
          </div>

          <Month month={month} days={days} today={today} selected={day?.date} onSelect={chooseDay} />

          {days.length > 0 && <p className='border-t border-[#1C1A17]/12 pt-4 pl-2.5 text-[13px] leading-relaxed text-[#7A7368] sm:pl-4'>{CALENDAR_COPY.legend}</p>}
        </div>

        <div className='flex min-h-[420px] flex-col rounded-[28px] bg-[#F1ECE3] p-6 sm:p-8'>
          {day ? (
            <DayPanel day={day} isNext={day === days[0]} picked={slot} onPick={setChosenSlot} verified={user?.verified ?? false} />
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
    </section>
  );
};
