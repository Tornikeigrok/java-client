import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { CONTACT_ROUTE, PHOTOS_ROUTE } from '../constants/dashboard-header-constants';
import {
  BOOKING_STEPS,
  NOTES_MAX_LENGTH,
  OTHER_ROOM,
  OTHER_ROOM_MAX_LENGTH,
  PLACE_SPACES,
  ROOMS,
  ROOM_SELECTION_COPY,
  ROOM_SELECTION_META,
  ROOM_SELECTION_MOTION as MOTION,
  WORKPLACE_COPY,
  WORKPLACE_NOTES_MAX_LENGTH,
  type Place,
} from '../constants/dashboard-room-selection-constants';
import {
  draftFromForm,
  EMPTY_DRAFT,
  placeOf,
  readDraft,
  roomSelectionErrors,
  spaceCount,
  type BookingDraft,
  type RoomSelectionErrors,
} from '../utils/dashboard-booking-draft-utils';
import { BookingRail, BookingSubmit, CLIP, EASE, startAt } from '../utils/dashboard-booking-shared-components';
import { ArrowIcon } from '../utils/dashboard-header-shared-components';
import { PlaceSwitch } from './place-switch';
import { SpaceCount } from './space-count';
import { WorkplaceDetails } from './workplace-details';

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

function RoomRow({ name, covers, delay, picked, roomy }: (typeof ROOMS)[number] & { delay: number; picked: boolean; roomy: boolean }) {
  return (
    <label
      className={`group relative flex ${roomy ? 'min-h-[96px] sm:min-h-[100px]' : 'min-h-[76px] sm:min-h-[88px]'} cursor-pointer items-center gap-4 px-4 py-3 text-[#1C1A17] has-checked:text-[#FBFAF7] has-focus-visible:z-10 has-focus-visible:ring-2 has-focus-visible:ring-[#1C1A17] has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-[#FBFAF7] motion-safe:transition-colors motion-safe:duration-300`}
    >
      <input
        type='checkbox'
        name='rooms'
        value={name}
        defaultChecked={picked}
        data-other={name === OTHER_ROOM || undefined}
        className='sr-only scroll-mt-48 checked:[counter-increment:picked]'
      />
      <span aria-hidden='true' className='absolute inset-x-0 bottom-0 h-px origin-left bg-[#1C1A17]/15 motion-safe:animate-rule-x' style={startAt(delay)} />
      {/* The fill covers the row's own rule, so stacked picks show no seam. */}
      <span
        aria-hidden='true'
        className={`absolute inset-0 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} group-has-checked:scale-x-100 pointer-fine:group-[:hover:not(:has(:checked))]:scale-x-[0.008]`}
      />
      <span className='relative min-w-0 flex-1'>
        <span className={`${CLIP} block`}>
          <span className='grid text-[28px] leading-[1.2] motion-safe:animate-rise-in sm:text-[31px]' style={startAt(delay)}>
            <span
              className={`col-start-1 row-start-1 font-medium tracking-[-0.04em] motion-safe:transition-[translate,color] ${EASE} group-has-checked:-translate-y-[115%] pointer-fine:group-has-[label:hover]/list:text-[#1C1A17]/40 pointer-fine:group-hover:translate-x-2 pointer-fine:group-hover:text-[#1C1A17]!`}
            >
              {name}
            </span>
            <em
              aria-hidden='true'
              className={`col-start-1 row-start-1 translate-y-[115%] font-serif text-[1.08em] leading-[1.11] tracking-[-0.01em] motion-safe:transition-[translate] ${EASE} group-has-checked:translate-y-0 pointer-fine:group-hover:translate-x-2`}
            >
              {name}
            </em>
          </span>
        </span>{' '}
        <span
          className={`mt-0.5 block text-[14px] leading-snug sm:text-[15px] text-[#6B655B] group-has-checked:text-[#FBFAF7] motion-safe:animate-item-in motion-safe:transition-[color,opacity] motion-safe:duration-300 ${roomy && name !== OTHER_ROOM ? 'group-has-checked:opacity-0' : ''}`}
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

function RoomPicker({ place, draft, errors }: { place: Place; draft: BookingDraft; errors: RoomSelectionErrors }) {
  const { rooms, pickAny, other } = ROOM_SELECTION_COPY;
  const atWork = place === 'WORKPLACE';
  return (
    <fieldset aria-describedby='rooms-error' className='group/rooms min-w-0'>
      <legend className='sr-only'>{rooms}</legend>
      <div className='flex flex-col [counter-reset:picked]'>
        <div className='group/list relative grid pt-px sm:grid-cols-2 sm:gap-x-6'>
          <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17] motion-safe:animate-rule-x' />
          {PLACE_SPACES[place].map((room, i) => (
            <div key={room.name} className='group/cell relative grid'>
              <RoomRow {...room} delay={MOTION.rows + i * MOTION.rowGap} picked={draft.rooms.includes(room.name)} roomy={atWork} />
              {atWork && room.name !== OTHER_ROOM && <SpaceCount space={room.name} initial={spaceCount(draft, room.name)} />}
            </div>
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
        <div className='overflow-hidden bg-[#5E6E4F] px-4 text-[#FBFAF7]'>
          <label htmlFor='other-room' className='block pt-5 text-[14px]'>{other.label}</label>
          <div className='mb-7'>
            <input
              id='other-room'
              name='otherRoom'
              type='text'
              maxLength={OTHER_ROOM_MAX_LENGTH}
              defaultValue={draft.otherRoom}
              placeholder={atWork ? WORKPLACE_COPY.otherPlaceholder : other.placeholder}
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

function LargerProject({ onLeave }: { onLeave: (form: HTMLFormElement) => void }) {
  const { clinical, larger } = WORKPLACE_COPY;
  return (
    <div className='motion-safe:animate-item-in' style={startAt(MOTION.notes)}>
      <p className='px-4 pt-5 text-[14px] leading-relaxed text-pretty text-[#6B655B]'>{clinical}</p>
      <div className='mt-7 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[20px] bg-[#E6E7D7] px-5 py-5 sm:px-6'>
        <div className='min-w-0 flex-1 basis-64'>
          <h2 className='text-[20px] leading-snug font-medium tracking-[-0.03em] text-[#1C1A17]'>{larger.title}</h2>
          <p className='mt-1 max-w-[46ch] text-[15px] leading-relaxed text-pretty text-[#4A463F]'>{larger.body}</p>
        </div>
        <Link
          to={CONTACT_ROUTE}
          onClick={(e) => {
            const form = e.currentTarget.closest('form');
            if (form) onLeave(form);
          }}
          className='group inline-flex items-center gap-2 border-b border-[#1C1A17]/40 pb-0.5 text-[16px] font-medium text-[#1C1A17] transition-colors hover:border-[#1C1A17]'
        >
          {larger.link}
          <ArrowIcon className='size-4 transition-transform duration-300 group-hover:translate-x-0.5' />
        </Link>
      </div>
    </div>
  );
}

// Second step of a booking: which rooms, plus a note for the organizer. Photos come next.
export const DashboardRoomSelection = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const saved = readDraft(useLocation().state);
  const [place, setPlace] = useState(() => placeOf(saved));
  const [drafts, setDrafts] = useState<Partial<Record<Place, BookingDraft>>>({});
  const [errors, setErrors] = useState<RoomSelectionErrors>({});
  const { title, accent, body, notes, next } = ROOM_SELECTION_COPY;
  const atWork = place === 'WORKPLACE';
  const draft = drafts[place] ?? (placeOf(saved) === place ? saved : EMPTY_DRAFT);

  const switchPlace = (form: HTMLFormElement, to: Place) => {
    const left = draftFromForm(form);
    setDrafts((all) => ({ ...all, [place]: left }));
    setPlace(to);
    setErrors({});
  };

  const dropFixedErrors = (form: HTMLFormElement) => {
    if (!Object.keys(errors).length) return;
    const latest = roomSelectionErrors(draftFromForm(form));
    setErrors(Object.fromEntries(Object.entries(latest).filter(([field]) => field in errors)));
  };

  const keepDraft = (form: HTMLFormElement) => {
    const state = draftFromForm(form);
    navigate({ search: params.toString() }, { replace: true, state });
    return state;
  };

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
            const { name, value } = e.target as unknown as HTMLInputElement;
            if (name === 'place') switchPlace(e.currentTarget, value as Place);
            else dropFixedErrors(e.currentTarget);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const found = roomSelectionErrors(draftFromForm(form));
            setErrors(found);
            const missing = Object.keys(found);
            if (missing.length) {
              form.querySelector<HTMLInputElement>(missing.map((field) => `[name='${field}']`).join())?.focus();
              return;
            }
            const state = keepDraft(form);
            navigate({ pathname: PHOTOS_ROUTE, search: params.toString() }, { state });
          }}
          className='min-w-0 lg:pt-16 lg:pb-28 short:pt-8'>
          <PlaceSwitch initial={placeOf(saved)} />
          <RoomPicker key={place} place={place} draft={draft} errors={errors} />
          {atWork && (
            <>
              <LargerProject onLeave={keepDraft} />
              <WorkplaceDetails draft={draft} errors={errors} onFill={dropFixedErrors} />
            </>
          )}

          <div className='mt-14 px-4 motion-safe:animate-item-in sm:px-6 lg:mt-16' style={startAt(MOTION.notes)}>
            <label htmlFor='customer-note' className='text-[26px] font-medium tracking-[-0.035em] text-[#1C1A17]'>{notes.title}</label>
            <p id='customer-note-hint' className='mt-1.5 text-[15px] leading-relaxed text-[#6B655B]'>{notes.hint}</p>
            {/* Grows with what's typed. On focus, olive runs along its line the way it fills a room. */}
            <div className='relative mt-6'>
              <textarea
                id='customer-note'
                name='customerNote'
                rows={2}
                maxLength={atWork ? WORKPLACE_NOTES_MAX_LENGTH : NOTES_MAX_LENGTH}
                defaultValue={saved.customerNote}
                aria-invalid={!!errors.customerNote}
                aria-describedby={errors.customerNote ? 'customer-note-hint customer-note-error' : 'customer-note-hint'}
                placeholder={atWork ? WORKPLACE_COPY.notesPlaceholder : notes.placeholder}
                className='peer block min-h-[84px] w-full resize-none rounded-none border-b border-[#1C1A17]/30 bg-transparent pb-4 text-[20px] leading-[1.5] text-[#1C1A17] outline-none field-sizing-content placeholder:font-serif placeholder:text-[1.15em] placeholder:text-[#7A7368] placeholder:italic sm:text-[22px]'
              />
              <span aria-hidden='true' className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} peer-focus:scale-x-100`} />
            </div>
            <p id='customer-note-error' role='alert' className='mt-2.5 text-[15px] text-[#9B3D2E] empty:hidden'>{errors.customerNote?.[0]}</p>
          </div>

          <BookingSubmit>{next}</BookingSubmit>
        </form>
      </div>
    </main>
  );
};
