import type { ReactNode } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { BOOK_VISIT_ROUTE, DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';
import { BOOKING_STEPS, ROOM_SELECTION_MOTION as MOTION, VISIT_COPY } from '../constants/dashboard-room-selection-constants';
import { useAvailability } from '../hooks/use-availability';
import { formatTime, fromDateKey } from './dashboard-calendar-utils';
import { readDraft } from './dashboard-booking-draft-utils';
import { ArrowIcon, CheckIcon } from './dashboard-header-shared-components';

// Shared by the booking pages (rooms, then photos).
export const EASE = 'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]';
export const startAt = (ms: number) => ({ animationDelay: `${ms}ms` });
export const CLIP = 'inline-block [clip-path:inset(0_-1em)]';
const STEP_LINK = 'mt-3 inline-block border-b border-[#1C1A17]/40 pb-0.5 text-[15px] text-[#1C1A17] transition-colors hover:border-[#1C1A17]';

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

interface BookingRailProps {
  titleId: string;
  title: string;
  accent: string;
  body: string;
  progress: string;
  current: 2 | 3;
}

// Left column of a booking page: its title, then the three steps with the visit chosen in ?slot.
// Exactly the screen below the 4rem header, so on a desktop it holds still while the page scrolls.
// Scrolls by itself only if the screen is too short to show it all. The side padding keeps the italic's overhang uncut.
export function BookingRail({ titleId, title, accent, body, progress, current }: BookingRailProps) {
  const [params] = useSearchParams();
  const { state } = useLocation();
  const { data: days, isPending, isError } = useAvailability();
  const slotId = params.get('slot');
  const visit = days
    ?.flatMap((day) => day.slots.map((slot) => ({ ...slot, date: day.date })))
    .find((slot) => slot.id === Number(slotId));

  return (
    <div className='self-start lg:sticky lg:top-16 lg:-ml-4 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:pt-16 lg:pb-6 lg:pl-4 short:pt-8'>
      <h1 id={titleId} className='text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] lg:text-[60px] short:text-[48px]'>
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
          <p>{progress}</p>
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
            <Link to={DASHBOARD_HOME_ROUTE} className={STEP_LINK}>
              {visit || (isPending && slotId) ? VISIT_COPY.change : VISIT_COPY.choose}
            </Link>
          </BookingStep>
          <BookingStep number={2} label={BOOKING_STEPS.rooms.label} state={current === 2 ? 'current' : readDraft(state).rooms.length ? 'done' : 'upcoming'}>
            {current === 2 ? (
              <StepHint>{BOOKING_STEPS.rooms.hint}</StepHint>
            ) : (
              <Link to={{ pathname: BOOK_VISIT_ROUTE, search: params.toString() }} state={state} className={STEP_LINK}>{BOOKING_STEPS.rooms.change}</Link>
            )}
          </BookingStep>
          <BookingStep number={3} label={BOOKING_STEPS.photos.label} state={current === 3 ? 'current' : 'upcoming'}>
            <StepHint>{current === 3 ? BOOKING_STEPS.photos.current : BOOKING_STEPS.photos.hint}</StepHint>
          </BookingStep>
        </ol>
      </section>
    </div>
  );
}

// The page's last line: hovering floods it like a picked room.
export function BookingSubmit({ pending = false, children }: { pending?: boolean; children: ReactNode }) {
  return (
    <button
      type='submit'
      aria-disabled={pending}
      aria-busy={pending}
      className='group relative mt-14 flex min-h-14 w-full cursor-pointer items-center justify-between gap-5 overflow-hidden rounded-xl bg-[#1C1A17] px-4 text-left text-[#FBFAF7] outline-none focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#FBFAF7] aria-disabled:cursor-wait sm:min-h-16 sm:px-6'
    >
      <span aria-hidden='true' className={`absolute inset-0 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} pointer-fine:group-hover:scale-x-100 group-aria-busy:scale-x-100`} />
      <span className={`relative text-[17px] font-medium tracking-[-0.015em] motion-safe:transition-[translate] ${EASE} pointer-fine:group-hover:translate-x-1.5 sm:text-[18px]`}>{children}</span>
      <span className='relative grid size-8 shrink-0 place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17]'>
        {pending ? (
          <svg viewBox='0 0 24 24' className='size-[18px] motion-safe:animate-spin motion-safe:[animation-duration:800ms]' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' aria-hidden='true'>
            <circle cx='12' cy='12' r='9' className='opacity-15' />
            <path d='M12 3a9 9 0 0 1 9 9' />
          </svg>
        ) : (
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        )}
      </span>
    </button>
  );
}
