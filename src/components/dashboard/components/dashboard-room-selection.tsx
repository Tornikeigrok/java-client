import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { PHOTOS_ROUTE } from '../constants/dashboard-header-constants';
import {
  BOOKING_STEPS,
  NOTES_MAX_LENGTH,
  OTHER_ROOM,
  OTHER_ROOM_MAX_LENGTH,
  ROOMS,
  ROOM_SELECTION_COPY,
  ROOM_SELECTION_META,
  ROOM_SELECTION_MOTION as MOTION,
} from '../constants/dashboard-room-selection-constants';
import { draftFromForm, readDraft, roomSelectionErrors, type BookingDraft, type RoomSelectionErrors } from '../utils/dashboard-booking-draft-utils';
import { BookingRail, BookingSubmit, CLIP, EASE, startAt } from '../utils/dashboard-booking-shared-components';
import { useState } from 'react';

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
function RoomRow({ name, covers, delay, picked }: (typeof ROOMS)[number] & { delay: number; picked: boolean }) {
  return (
    <label className='group relative flex min-h-[80px] cursor-pointer items-center gap-5 px-4 py-4 text-[#1C1A17] has-checked:text-[#FBFAF7] has-focus-visible:z-10 has-focus-visible:ring-2 has-focus-visible:ring-[#1C1A17] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[#FBFAF7] sm:min-h-[92px] sm:px-6 motion-safe:transition-colors motion-safe:duration-300'>
      <input 
       type='checkbox' 
       name='rooms' 
       value={name} 
       defaultChecked={picked} 
       data-other={name === OTHER_ROOM || undefined} 
       className='sr-only scroll-mt-48 checked:[counter-increment:picked]' />
       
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

function RoomPicker({ draft, errors }: { draft: BookingDraft; errors: RoomSelectionErrors }) {
  const { rooms, pickAny, other } = ROOM_SELECTION_COPY;
  return (
    <fieldset aria-describedby='rooms-error' className='group/rooms min-w-0'>
      <legend className='sr-only'>{rooms}</legend>
      <div className='flex flex-col [counter-reset:picked]'>
        <div className='group/list relative pt-px'>
          <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17] motion-safe:animate-rule-x' />
          {ROOMS.map((room, i) => (
            <RoomRow key={room.name} {...room} delay={MOTION.rows + i * MOTION.rowGap} picked={draft.rooms.includes(room.name)} />
          ))}
        </div>
        {/* Counted by CSS, which only sees boxes that come before it: so it's written after the list and shown above it. */}
        <div aria-hidden='true' className='order-first flex justify-between pb-3 text-[14px] text-[#6B655B] motion-safe:animate-item-in'>
          <span>{rooms}</span>
          <span className='group-has-[:checked]/rooms:hidden'>{pickAny}</span>
          <span className="hidden font-medium text-[#4E5D41] tabular-nums group-has-[:checked]/rooms:block before:content-[counter(picked)_'_selected']" />
        </div>
        <p id='rooms-error' role='alert' className='order-first pb-3 text-[15px] text-[#9B3D2E] empty:hidden'>{errors.rooms?.[0]}</p>
      </div>

      {/* The last row's block grows to ask which space. Hidden from the keyboard until then. */}
      <div
        className={`invisible grid grid-rows-[0fr] opacity-0 motion-safe:transition-[grid-template-rows,opacity,visibility] ${EASE} group-has-[[data-other]:checked]/rooms:visible group-has-[[data-other]:checked]/rooms:grid-rows-[1fr] group-has-[[data-other]:checked]/rooms:opacity-100`}
      >
        <div className='overflow-hidden bg-[#5E6E4F] px-4 text-[#FBFAF7] sm:px-6'>
          <label htmlFor='other-room' className='block pt-2 text-[14px]'>{other.label}</label>
          <div className='mb-7'>
            <input
              id='other-room'
              name='otherRoom'
              type='text'
              maxLength={OTHER_ROOM_MAX_LENGTH}
              defaultValue={draft.otherRoom}
              placeholder={other.placeholder}
              aria-invalid={!!errors.otherRoom}
              aria-describedby='other-room-error'
              className='h-13 w-full scroll-my-40 rounded-none border-b border-[#FBFAF7]/50 bg-transparent text-[20px] outline-none transition-[border-color,box-shadow] placeholder:text-[#E9EBDD] focus:border-[#FBFAF7] focus:shadow-[0_1px_0_0_#FBFAF7] aria-invalid:border-[#FBFAF7] sm:text-[22px]'
            />
            <p id='other-room-error' role='alert' className='mt-2.5 text-[15px] font-medium empty:hidden'>{errors.otherRoom?.[0]}</p>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

// Second step of a booking: which rooms, plus a note for the organizer. Photos come next.
export const DashboardRoomSelection = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const draft = readDraft(useLocation().state);
  const [errors, setErrors] = useState<RoomSelectionErrors>({});
  const { title, accent, body, notes, next } = ROOM_SELECTION_COPY;

  return (
    <main aria-labelledby='rooms-title' className='min-h-screen bg-[#FBFAF7]'>
      <title>{ROOM_SELECTION_META.title}</title>
      <meta name='description' content={ROOM_SELECTION_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-4 pt-10 pb-20 lg:grid-cols-[320px_1fr] lg:px-8 lg:py-0 xl:grid-cols-[360px_1fr] xl:gap-x-24'>
        <BookingRail titleId='rooms-title' title={title} accent={accent} body={body} progress={BOOKING_STEPS.progress} current={2} />

        {/* Hands everything to the photos page. Also kept on this page's own history entry, so the back button brings it back. */}
        <form
          onChange={(e) => {
            if (!errors.rooms && !errors.otherRoom) return;
            const latest = roomSelectionErrors(draftFromForm(e.currentTarget));
            setErrors({ rooms: errors.rooms && latest.rooms, otherRoom: errors.otherRoom && latest.otherRoom });
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const state = draftFromForm(form);
            const found = roomSelectionErrors(state);
            setErrors(found);
            const [missing] = Object.keys(found);
            if (missing) {
              form.querySelector<HTMLInputElement>(`[name='${missing}']`)?.focus();
              return;
            }
            const search = params.toString();
            navigate({ search }, { replace: true, state });
            navigate({ pathname: PHOTOS_ROUTE, search }, { state });
          }}
          className='min-w-0 lg:pt-16 lg:pb-28 short:pt-8'>
          <RoomPicker draft={draft} errors={errors} />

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
                defaultValue={draft.customerNote}
                aria-describedby='customer-note-hint'
                placeholder={notes.placeholder}
                className='peer block min-h-[84px] w-full resize-none rounded-none border-b border-[#1C1A17]/30 bg-transparent pb-4 text-[20px] leading-[1.5] text-[#1C1A17] outline-none field-sizing-content placeholder:font-serif placeholder:text-[1.15em] placeholder:text-[#7A7368] placeholder:italic sm:text-[22px]'
              />
              <span aria-hidden='true' className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} peer-focus:scale-x-100`} />
            </div>
          </div>

          <BookingSubmit>{next}</BookingSubmit>
        </form>
      </div>
    </main>
  );
};
