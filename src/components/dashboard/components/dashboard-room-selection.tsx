import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';
import {
  BOOKING_STEPS,
  NOTES_MAX_LENGTH,
  OTHER_ROOM,
  OTHER_ROOM_MAX_LENGTH,
  ROOMS,
  ROOM_SELECTION_COPY,
  ROOM_SELECTION_META,
  ROOM_SELECTION_MOTION as MOTION,
  VISIT_COPY,
} from '../constants/dashboard-room-selection-constants';
import { useAvailability } from '../hooks/use-availability';
import { formatTime, fromDateKey } from '../utils/dashboard-calendar-utils';
import { ArrowIcon, CheckIcon } from '../utils/dashboard-header-shared-components';


const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
const startAt = (ms: number) => ({ animationDelay: `${ms}ms` });
const CLIP = 'inline-block [clip-path:inset(0_-1em)]';



// Plus that turns into a check: the plus spins away while the check is drawn.
function PickMark() {
  return (
    <span className='grid size-9 place-items-center rounded-full border border-[#1C1A17]/25 text-[#1C1A17] transition-colors duration-300 group-hover:border-[#1C1A17] group-has-checked:border-[#FBFAF7] group-has-checked:bg-[#FBFAF7] group-has-checked:text-[#4E5D41]'>
      <svg viewBox='0 0 24 24' className='size-[18px]' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <path d='M12 5v14M5 12h14' className={`origin-center motion-safe:transition-[rotate,opacity] ${EASE} group-has-checked:rotate-90 group-has-checked:opacity-0`} />
        <path
          d='M5 12.5l4.5 4.5L19 7.5'
          pathLength={1}
          className={`opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] motion-safe:transition-[stroke-dashoffset] ${EASE} group-has-checked:opacity-100 group-has-checked:[stroke-dashoffset:0] motion-safe:group-has-checked:delay-150`}
        />
      </svg>
    </span>
  );
}

// One line of the index. It's a plain checkbox underneath. Hovering shows an edge of olive; checking floods the row with it and
// turns the name to serif, so neighbouring picks join into one block. While one row is hovered, the unpicked others step back.
function RoomRow({ name, covers, delay }: (typeof ROOMS)[number] & { delay: number }) {
  return (
    <label className='group relative flex min-h-[80px] cursor-pointer items-center gap-5 px-4 py-4 text-[#1C1A17] has-checked:text-[#FBFAF7] has-focus-visible:z-10 has-focus-visible:ring-2 has-focus-visible:ring-[#1C1A17] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[#FBFAF7] sm:min-h-[92px] sm:px-6 motion-safe:transition-colors motion-safe:duration-300'>
      <input type='checkbox' name='rooms' value={name} data-other={name === OTHER_ROOM || undefined} className='sr-only checked:[counter-increment:picked]' />
      <span aria-hidden='true' className='absolute inset-x-0 bottom-0 h-px origin-left bg-[#1C1A17]/15 motion-safe:animate-rule-x' style={startAt(delay)} />
      {/* The fill covers the row's own rule, so stacked picks show no seam. */}
      <span
        aria-hidden='true'
        className={`absolute inset-0 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} group-has-checked:scale-x-100 pointer-fine:group-[:hover:not(:has(:checked))]:scale-x-[0.008]`}
      />
      <span className='relative min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-6'>
        <span className={`${CLIP} max-sm:block`}>
          <span className='grid text-[30px] leading-[1.2] motion-safe:animate-rise-in sm:text-[40px]' style={startAt(delay)}>
            <span
              className={`col-start-1 row-start-1 font-medium tracking-[-0.04em] motion-safe:transition-[translate,color] ${EASE} group-has-checked:-translate-y-[115%] pointer-fine:group-has-[label:hover]/list:text-[#1C1A17]/35 pointer-fine:group-hover:translate-x-3 pointer-fine:group-hover:text-[#1C1A17]!`}
            >
              {name}
            </span>
            <em
              aria-hidden='true'
              className={`col-start-1 row-start-1 translate-y-[115%] font-serif text-[1.08em] leading-[1.11] tracking-[-0.01em] motion-safe:transition-[translate] ${EASE} group-has-checked:translate-y-0 pointer-fine:group-hover:translate-x-3`}
            >
              {name}
            </em>
          </span>
        </span>{' '}
        <span
          className='mt-1 block text-[14px] text-[#6B655B] group-has-checked:text-[#FBFAF7] motion-safe:animate-item-in motion-safe:transition-colors motion-safe:duration-300 sm:mt-0 sm:text-right sm:text-[15px]'
          style={startAt(delay + 300)}
        >
          {covers}
        </span>
      </span>
      <span className='relative shrink-0 motion-safe:animate-item-in' style={startAt(delay + 300)}>
        <PickMark />
      </span>
    </label>
  );
}

function RoomPicker() {
  const { rooms, pickAny, other } = ROOM_SELECTION_COPY;
  return (
    <fieldset className='group/rooms min-w-0'>
      <legend className='sr-only'>{rooms}</legend>
      <div className='flex flex-col [counter-reset:picked]'>
        <div className='group/list relative pt-px'>
          <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17] motion-safe:animate-rule-x' />
          {ROOMS.map((room, i) => (
            <RoomRow key={room.name} {...room} delay={MOTION.rows + i * MOTION.rowGap} />
          ))}
        </div>
        {/* Counted by CSS, which only sees boxes that come before it: so it's written after the list and shown above it. */}
        <div aria-hidden='true' className='order-first flex justify-between pb-3 text-[14px] text-[#6B655B] motion-safe:animate-item-in'>
          <span>{rooms}</span>
          <span className='group-has-[:checked]/rooms:hidden'>{pickAny}</span>
          <span className="hidden font-medium text-[#4E5D41] tabular-nums group-has-[:checked]/rooms:block before:content-[counter(picked)_'_selected']" />
        </div>
      </div>

      {/* The last row's block grows to ask which space. Hidden from the keyboard until then. */}
      <div
        className={`invisible grid grid-rows-[0fr] opacity-0 motion-safe:transition-[grid-template-rows,opacity,visibility] ${EASE} group-has-[[data-other]:checked]/rooms:visible group-has-[[data-other]:checked]/rooms:grid-rows-[1fr] group-has-[[data-other]:checked]/rooms:opacity-100`}
      >
        <div className='overflow-hidden bg-[#5E6E4F] px-4 text-[#FBFAF7] sm:px-6'>
          <label htmlFor='other-room' className='block pt-2 text-[14px]'>{other.label}</label>
          <input
            id='other-room'
            name='otherRoom'
            type='text'
            maxLength={OTHER_ROOM_MAX_LENGTH}
            placeholder={other.placeholder}
            className='mb-7 h-13 w-full rounded-none border-b border-[#FBFAF7]/50 bg-transparent text-[20px] outline-none transition-[border-color,box-shadow] placeholder:text-[#E9EBDD] focus:border-[#FBFAF7] focus:shadow-[0_1px_0_0_#FBFAF7] sm:text-[22px]'
          />
        </div>
      </div>
    </fieldset>
  );
}

type StepState = 'done' | 'current' | 'upcoming';
const STEP_MARKER: Record<StepState, string> = {
  done: 'bg-[#5E6E4F] text-[#FBFAF7]',
  current: 'bg-[#1C1A17] text-[#FBFAF7]',
  upcoming: 'border border-[#1C1A17]/30 text-[#6B655B]',
};

// A step with its number (a check once done), and a line down to the next one: solid behind you, faint ahead.
function BookingStep({ number, label, state, children }: { number: number; label: string; state: StepState; children: ReactNode }) {
  const delay = MOTION.steps + (number - 1) * MOTION.stepGap;
  return (
    <li aria-current={state === 'current' ? 'step' : undefined} className='group/step relative flex gap-4 pb-8 last:pb-0 short:not-last:pb-5'>
      <span
        aria-hidden='true'
        className={`absolute top-9 bottom-1 left-3.5 -ml-[0.5px] w-px origin-top motion-safe:animate-rule-y group-last/step:hidden ${state === 'done' ? 'bg-[#5E6E4F]' : 'bg-[#1C1A17]/20'}`}
        style={startAt(delay + 150)}
      />
      <span aria-hidden='true' className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-medium tabular-nums motion-safe:animate-item-in ${STEP_MARKER[state]}`} style={startAt(delay)}>
        {state === 'done' ? <CheckIcon className='size-3.5' /> : number}
      </span>
      <div className='min-w-0 pt-0.5 motion-safe:animate-item-in' style={startAt(delay + 60)}>
        <h3 className={`text-[16px] leading-6 ${state === 'upcoming' ? 'text-[#6B655B]' : 'font-medium text-[#1C1A17]'}`}>
          {label}
          {state === 'done' && <span className='sr-only'> (done)</span>}
        </h3>
        {children}
      </div>
    </li>
  );
}

const StepHint = ({ children }: { children: ReactNode }) => <p className='mt-1 max-w-[30ch] text-[15px] leading-normal text-[#6B655B]'>{children}</p>;

function VisitMessage({ title, body }: { title: string; body: string }) {
  return (
    <>
      <p className='mt-2 font-serif text-[28px] leading-[1.05] tracking-[-0.01em] text-[#1C1A17]'>{title}</p>
      <StepHint>{body}</StepHint>
    </>
  );
}

// Second step of a booking: which rooms, plus a note for the organizer. Photos come next.
export const DashboardRoomSelection = () => {
  const [params] = useSearchParams();
  const { data: days, isPending, isError } = useAvailability();
  const slotId = params.get('slot');
  const visit = days
    ?.flatMap((day) => day.slots.map((slot) => ({ ...slot, date: day.date })))
    .find((slot) => slot.id === Number(slotId));
  const { title, accent, body, notes, next } = ROOM_SELECTION_COPY;

  return (
    <main aria-labelledby='rooms-title' className='min-h-screen bg-[#FBFAF7]'>
      <title>{ROOM_SELECTION_META.title}</title>
      <meta name='description' content={ROOM_SELECTION_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-4 pt-10 pb-20 lg:grid-cols-[320px_1fr] lg:px-8 lg:py-0 xl:grid-cols-[360px_1fr] xl:gap-x-24'>
        {/* Exactly the screen below the 4rem header, so on a desktop it holds still while the rooms scroll.
            Scrolls by itself only if the screen is too short to show it all. The side padding keeps the italic's overhang uncut. */}
        <div className='self-start lg:sticky lg:top-16 lg:-ml-4 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:pt-16 lg:pb-6 lg:pl-4 short:pt-8'>
          <h1 id='rooms-title' className='text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[60px] short:text-[48px]'>
            <span className={`${CLIP} pb-[0.12em]`}>
              <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title)}>{title}</span>
            </span>{' '}
            <em className={`${CLIP} -mt-[0.12em] pb-[0.2em] font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]`}>
              <span className='block motion-safe:animate-rise-in' style={startAt(MOTION.title + MOTION.titleGap)}>{accent}</span>
            </em>
          </h1>
          <p className='mt-3 max-w-[34ch] text-[16px] leading-relaxed text-[#5F594F] motion-safe:animate-item-in' style={startAt(MOTION.title + 3 * MOTION.titleGap)}>{body}</p>

          <section aria-labelledby='booking-title' className='relative mt-9 pt-4 lg:mt-12 short:mt-7'>
            <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17] motion-safe:animate-rule-x' />
            <div className='flex items-baseline justify-between text-[14px] text-[#6B655B] motion-safe:animate-item-in' style={startAt(MOTION.steps)}>
              <h2 id='booking-title'>{BOOKING_STEPS.title}</h2>
              <p>{BOOKING_STEPS.progress}</p>
            </div>

            <ol className='mt-6'>
              <BookingStep number={1} label={BOOKING_STEPS.time.label} state={visit ? 'done' : 'upcoming'}>
                <div role='status'>
                  {visit ? (
                    <div className='motion-safe:animate-item-in'>
                      <p className='mt-2 font-serif text-[34px] leading-none tracking-[-0.015em] text-[#1C1A17] lg:text-[38px]'>
                        {fromDateKey(visit.date).toLocaleDateString('en-US', { weekday: 'long' })},
                        <br />
                        {fromDateKey(visit.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                      </p>
                      <p className='mt-2.5 text-[17px] text-[#1C1A17] tabular-nums'>{formatTime(visit.time)}</p>
                    </div>
                  ) : !slotId ? (
                    <VisitMessage {...VISIT_COPY.none} />
                  ) : isPending ? (
                    // As tall as the date that replaces it, so the steps below don't jump.
                    <div className='min-h-[111px] lg:min-h-[119px]'>
                      <StepHint>{VISIT_COPY.loading}</StepHint>
                    </div>
                  ) : (
                    <VisitMessage {...(isError ? VISIT_COPY.error : VISIT_COPY.taken)} />
                  )}
                </div>
                <Link
                  to={DASHBOARD_HOME_ROUTE}
                  className='mt-3 inline-block border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
                >
                  {visit || (isPending && slotId) ? VISIT_COPY.change : VISIT_COPY.choose}
                </Link>
              </BookingStep>
              <BookingStep number={2} label={BOOKING_STEPS.rooms.label} state='current'>
                <StepHint>{BOOKING_STEPS.rooms.hint}</StepHint>
              </BookingStep>
              <BookingStep number={3} label={BOOKING_STEPS.photos.label} state='upcoming'>
                <StepHint>{BOOKING_STEPS.photos.hint}</StepHint>
              </BookingStep>
            </ol>
          </section>
        </div>

        {/* Not wired up yet: this only stops Enter from reloading the page and losing the chosen time. */}
        <form onSubmit={(e) => e.preventDefault()} className='min-w-0 lg:pt-16 lg:pb-28 short:pt-8'>
          <RoomPicker />

          <div className='mt-14 px-4 motion-safe:animate-item-in sm:px-6 lg:mt-16' style={startAt(MOTION.notes)}>
            <label htmlFor='customer-note' className='text-[26px] font-medium tracking-[-0.035em] text-[#1C1A17]'>{notes.title}</label>
            <p id='customer-note-hint' className='mt-1.5 text-[15px] leading-relaxed text-[#6B655B]'>{notes.hint}</p>
            {/* Grows with what's typed. On focus, olive runs along its line the way it fills a room. */}
            <div className='relative mt-6'>
              <textarea
                id='customer-note'
                name='customerNote'
                rows={2}
                maxLength={NOTES_MAX_LENGTH}
                aria-describedby='customer-note-hint'
                placeholder={notes.placeholder}
                className='peer block min-h-[84px] w-full resize-none rounded-none border-b border-[#1C1A17]/30 bg-transparent pb-4 text-[20px] leading-[1.5] text-[#1C1A17] outline-none field-sizing-content placeholder:font-serif placeholder:text-[1.15em] placeholder:text-[#7A7368] placeholder:italic sm:text-[22px]'
              />
              <span aria-hidden='true' className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} peer-focus:scale-x-100`} />
            </div>
          </div>

          {/* The index's last line: hovering floods it like a picked room. */}
          <button
            type='submit'
            className='group relative mt-14 flex min-h-14 w-full cursor-pointer items-center justify-between gap-5 overflow-hidden bg-[#1C1A17] px-4 text-left text-[#FBFAF7] outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#FBFAF7] sm:min-h-16 sm:px-6'
          >
            <span aria-hidden='true' className={`absolute inset-0 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} pointer-fine:group-hover:scale-x-100`} />
            <span className={`relative text-[17px] font-medium tracking-[-0.015em] motion-safe:transition-[translate] ${EASE} pointer-fine:group-hover:translate-x-1.5 sm:text-[18px]`}>{next}</span>
            <span className='relative grid size-8 shrink-0 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
              <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
            </span>
          </button>
        </form>
      </div>
    </main>
  );
};
