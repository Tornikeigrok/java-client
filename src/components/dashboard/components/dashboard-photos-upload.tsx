import { startTransition, useLayoutEffect, useRef, useState, ViewTransition, type DragEvent, type SubmitEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { BOOK_VISIT_ROUTE } from '../constants/dashboard-header-constants';
import { ROOMS, WORKPLACE_SPACES } from '../constants/dashboard-room-selection-constants';
import {
  MAX_ROOM_PHOTOS,
  NO_ROOMS,
  PHOTO_ERRORS,
  PHOTO_SLOTS,
  PHOTO_TYPES,
  PHOTOS_COPY,
  PHOTOS_META,
  PHOTOS_MOTION as MOTION,
  SAMPLE_PRINTS,
} from '../constants/dashboard-photos-constants';
import { placeOf, readDraft, requestRoomName, roomNames, spaceCount } from '../utils/dashboard-booking-draft-utils';
import { BookingRail, BookingSubmit, CLIP, EASE, startAt } from '../utils/dashboard-booking-shared-components';
import { PlusIcon } from '../utils/dashboard-header-shared-components';
import { makePreview, pickPhotos, roomPhotosSchema, sendProblem, timeProblem, type Photo } from '../utils/dashboard-photos-utils';
import { useBookVisit } from '../hooks/use-book-visit';
import { useAvailability } from '../hooks/use-availability';
import { DASHBOARD_HOME_ROUTE } from '../constants/dashboard-header-constants';


const inputId = (index: number) => `room-photos-${index}`;
const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files');

// Viewfinder corners. They close in while files are held over the room, like a camera finding focus.
const CORNERS = [
  'top-3 left-3 border-t-2 border-l-2 group-data-dragging/room:translate-x-2 group-data-dragging/room:translate-y-2',
  'top-3 right-3 border-t-2 border-r-2 group-data-dragging/room:-translate-x-2 group-data-dragging/room:translate-y-2',
  'bottom-3 left-3 border-b-2 border-l-2 group-data-dragging/room:translate-x-2 group-data-dragging/room:-translate-y-2',
  'right-3 bottom-3 border-r-2 border-b-2 group-data-dragging/room:-translate-x-2 group-data-dragging/room:-translate-y-2',
];

// An empty place for a photo, saying which shot goes there. Clicking it opens the room's file picker.
function Slot({ index, htmlFor }: { index: number; htmlFor: string }) {
  const { title, hint, size } = PHOTO_SLOTS[index];
  return (
    <li className={`min-w-0 basis-0 motion-safe:transition-[flex-grow] ${EASE}`} style={{ flexGrow: size }}>
      <label
        htmlFor={htmlFor}
        className='group/slot relative flex h-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl bg-[#F1EDE4] px-4 text-center text-[#1C1A17] group-has-[input:focus-visible]/room:ring-2 group-has-[input:focus-visible]/room:ring-[#1C1A17] group-has-[input:focus-visible]/room:ring-offset-2 group-has-[input:focus-visible]/room:ring-offset-[#FBFAF7] group-data-dragging/room:text-[#FBFAF7] motion-safe:transition-colors motion-safe:duration-300 pointer-fine:hover:bg-[#E9E3D6]'
      >
        <span aria-hidden='true' className={`absolute inset-0 origin-bottom scale-y-0 bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE} group-data-dragging/room:scale-y-100`} />
        {CORNERS.map((corner) => (
          <span
            key={corner}
            aria-hidden='true'
            className={`absolute size-4 border-[#1C1A17]/35 group-hover/slot:border-[#1C1A17] group-data-dragging/room:border-[#FBFAF7]! motion-safe:transition-[translate,border-color] sm:size-5 ${EASE} ${corner}`}
          />
        ))}
        <span className='relative grid size-10 place-items-center rounded-full bg-[#1C1A17] text-[#FBFAF7] transition-colors duration-300 group-hover/slot:bg-[#5E6E4F]'>
          <PlusIcon className={`size-4 motion-safe:transition-[rotate] ${EASE} group-hover/slot:rotate-90`} />
        </span>
        <span className='relative mt-3 text-[16px] leading-tight font-medium tracking-[-0.02em] sm:text-[19px]'>
          <span className='group-data-dragging/room:hidden'>{title}</span>
          <em aria-hidden='true' className='hidden font-serif text-[1.15em] font-normal group-data-dragging/room:inline'>{PHOTOS_COPY.release}</em>
        </span>
        <span className='relative mt-1 text-[13px] leading-snug text-balance text-[#6B655B] group-data-dragging/room:text-[#FBFAF7] sm:text-[14px]'>{hint}</span>
      </label>
    </li>
  );
}

// One photo. Takes its share of the row by its shape, so a room always fills one row, edge to edge.
function Print({ photo: { file, ratio, preview }, room, onRemove }: { photo: Photo; room: string; onRemove: () => void }) {
  return (
    <li
      className={`group/print relative min-w-0 basis-0 overflow-hidden rounded-xl bg-[#EAE4D8] motion-safe:transition-[flex-grow] ${EASE}`}
      style={{ flexGrow: ratio }}
    >
      {preview && <img src={preview} alt={file.name} className='absolute inset-0 size-full object-cover motion-safe:animate-develop' />}
      <button
        type='button'
        onClick={onRemove}
        aria-label={PHOTOS_COPY.remove(file.name, room)}
        className='absolute top-2 right-2 grid size-9 cursor-pointer place-items-center rounded-full bg-[#FBFAF7] text-[#1C1A17] shadow-[0_2px_8px_rgba(28,26,23,0.25)] outline-none transition-[opacity,scale,background-color,color] duration-300 after:absolute after:-inset-1 hover:bg-[#1C1A17] hover:text-[#FBFAF7] focus-visible:ring-2 focus-visible:ring-[#1C1A17] focus-visible:ring-offset-2 pointer-fine:scale-75 pointer-fine:opacity-0 pointer-fine:group-hover/print:scale-100 pointer-fine:group-hover/print:opacity-100 pointer-fine:focus-visible:scale-100 pointer-fine:focus-visible:opacity-100'
      >
        <PlusIcon className='size-4 rotate-45' />
      </button>
    </li>
  );
}

interface RoomPhotosProps {
  name: string;
  count: number;
  index: number;
  photos: Photo[];
  error?: string;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
}

// One chosen room: its name, then a row of two places for photos. The name turns to serif once the room has a photo,
// the way it does when it's picked on the page before.
function RoomPhotos({ name, count, index, photos, error, onAdd, onRemove }: RoomPhotosProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = inputId(index);
  const errorId = `${id}-error`;
  const covers = count > 1 ? PHOTOS_COPY.typical(count) : [...ROOMS, ...WORKPLACE_SPACES].find((room) => room.name === name)?.covers;
  const delay = startAt(MOTION.rooms + index * MOTION.roomGap);

  return (
    <li
      data-ready={photos.length > 0 || undefined}
      data-dragging={dragging || undefined}
      onDragOver={(e) => {
        if (hasFiles(e)) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        setDragging(false);
        if (hasFiles(e)) onAdd([...e.dataTransfer.files]);
      }}
      className='group/room relative pt-5 pb-10 sm:pt-6 sm:pb-12'
    >
      <span aria-hidden='true' className='absolute inset-x-0 top-0 h-px origin-left bg-[#1C1A17]/15 motion-safe:animate-rule-x' style={delay} />
      <div className='flex items-end justify-between gap-5'>
        <div className='min-w-0'>
          <h3 className={`${CLIP} max-w-full align-top`}>
            <span className='grid text-[30px] leading-[1.2] motion-safe:animate-rise-in sm:text-[40px]' style={delay}>
              <span className={`col-start-1 row-start-1 truncate pr-[0.1em] font-medium tracking-[-0.04em] text-[#1C1A17] motion-safe:transition-[translate] ${EASE} group-data-ready/room:-translate-y-[115%]`}>
                {name}
              </span>
              <em
                aria-hidden='true'
                className={`col-start-1 row-start-1 translate-y-[115%] truncate pr-[0.1em] font-serif text-[1.08em] leading-[1.11] tracking-[-0.01em] text-[#5E6E4F] motion-safe:transition-[translate] ${EASE} group-data-ready/room:translate-y-0`}
              >
                {name}
              </em>
            </span>
          </h3>
          {covers && <p className='text-[14px] text-[#6B655B] motion-safe:animate-item-in sm:text-[15px]' style={delay}>{covers}</p>}
        </div>
        <p role='status' className='shrink-0 pb-0.5 text-[14px] text-[#6B655B] tabular-nums group-data-ready/room:font-medium group-data-ready/room:text-[#4E5D41]'>
          {photos.length ? PHOTOS_COPY.count(photos.length) : PHOTOS_COPY.required}
        </p>
      </div>

      <ul className='mt-4 flex h-[180px] gap-2 motion-safe:animate-item-in sm:mt-5 sm:h-[260px] sm:gap-3' style={delay}>
        {photos.map((photo) => (
          <ViewTransition key={photo.id} default='photo-move' enter='photo-in' exit='photo-out'>
            <Print
              photo={photo}
              room={name}
              onRemove={() => {
                onRemove(photo.id);
                // The button that had focus is about to go, so hand focus to the picker.
                inputRef.current?.focus({ preventScroll: true });
              }}
            />
          </ViewTransition>
        ))}
        {PHOTO_SLOTS.slice(photos.length).map((slot, i) => (
          <ViewTransition key={slot.title} default='photo-move'>
            <Slot index={photos.length + i} htmlFor={id} />
          </ViewTransition>
        ))}
      </ul>
      {/* One input for both slots. With no slot left to show its focus, tabbing skips it. */}
      <input
        ref={inputRef}
        id={id}
        type='file'
        multiple
        accept={PHOTO_TYPES.join()}
        tabIndex={photos.length < MAX_ROOM_PHOTOS ? undefined : -1}
        aria-label={PHOTOS_COPY.inputLabel(name)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => {
          onAdd([...(e.target.files ?? [])]);
          e.target.value = ''; // so a removed photo can be picked again
        }}
        className='sr-only'
      />
      <p id={errorId} role='alert' className='mt-3 text-[15px] text-[#9B3D2E] empty:hidden'>{error}</p>
    </li>
  );
}

function NoRooms({ search }: { search: string }) {
  return (
    <div className='flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-xl bg-[#F1EDE4] px-8 py-14 text-center motion-safe:animate-item-in'>
      <div aria-hidden='true' className='grid h-[190px] place-items-center'>
        {SAMPLE_PRINTS.map(({ image, ground, pose }) => (
          <span
            key={image}
            className={`col-start-1 row-start-1 w-[116px] rounded-[3px] bg-[#FFFEFB] p-2 pb-7 shadow-[0_1px_2px_rgba(28,26,23,0.12),0_14px_28px_-12px_rgba(28,26,23,0.35)] ${pose}`}
          >
            <span className={`flex aspect-square items-end justify-center overflow-hidden ${ground}`}>
              <img src={image} alt='' width={200} height={200} className='w-[82%]' />
            </span>
          </span>
        ))}
      </div>
      <h2 className='mt-6 text-[30px] leading-[1.2] font-medium tracking-[-0.04em] text-[#1C1A17] sm:text-[40px]'>{NO_ROOMS.title}</h2>
      <p className='mt-2 max-w-[34ch] text-[16px] leading-relaxed text-balance text-[#5F594F]'>{NO_ROOMS.body}</p>
      <Link
        to={{ pathname: BOOK_VISIT_ROUTE, search }}
        className='mt-6 inline-flex h-11 items-center rounded-full bg-[#1C1A17] px-5 text-[15px] font-medium text-[#FBFAF7] outline-none transition-colors duration-300 hover:bg-[#5E6E4F] focus-visible:ring-2 focus-visible:ring-[#5E6E4F] focus-visible:ring-offset-3'
      >
        {NO_ROOMS.link}
      </Link>
    </div>
  );
}

// Last step of a booking: one or two photos of every room chosen on the page before.
export const DashboardPhotosUpload = () => {
  const navigate = useNavigate();
  const { mutate, isPending, error: sendError } = useBookVisit();
  const { data: days, isError: daysFailed, refetch: refetchDays } = useAvailability();
  const { state, search } = useLocation();

  const slot = new URLSearchParams(search).get('slot');
  const visit = days
    ?.flatMap((day) => day.slots.map((slot) => ({ ...slot, date: day.date })))
    .find(({ id }) => id === Number(slot));

  const draft = readDraft(state);
  const rooms = roomNames(draft);
  const [photos, setPhotos] = useState<Record<string, Photo[]>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});
  // Missing photos are only pointed out after the first try at sending.
  const [tried, setTried] = useState(false);

  // The rooms page is left from its bottom, and the browser would keep that scroll position here.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const photosOf = (room: string) => photos[room] ?? [];
  const updateRoom = (room: string, change: (current: Photo[]) => Photo[]) =>
    setPhotos((all) => ({ ...all, [room]: change(all[room] ?? []) }));
  const setMessage = (room: string, message: string) => setMessages((all) => ({ ...all, [room]: message }));

  // Issues point at [room index, 'images'], or at nothing when it's about the whole request.
  const request = roomPhotosSchema.safeParse(rooms.map((name) => ({ name, images: photosOf(name).map(({ file }) => file) })));
  const issues = (tried && request.error?.issues) || [];
  // Only once the photos are fine: one thing to fix at a time.
  const showProblem = tried && request.success && !isPending;
  const problem = showProblem ? (visit ? sendError && sendProblem(sendError) : timeProblem({ slot, loaded: !!days, failed: daysFailed })) : null;
  const readyCount = rooms.filter((room) => photosOf(room).length > 0).length;

  const addPhotos = async (room: string, files: File[]) => {
    const { added, message } = pickPhotos(files, photosOf(room));
    setMessage(room, message);
    if (!added.length) return;
    startTransition(() => updateRoom(room, (current) => [...current, ...added]));

    // One at a time: a full-size phone photo takes about 50 MB while it's open. It also makes them develop in turn.
    for (const { id, file } of added) {
      const preview = await makePreview(file);
      if (preview) {
        updateRoom(room, (current) => current.map((photo) => (photo.id === id ? { ...photo, ...preview } : photo)));
      } else {
        updateRoom(room, (current) => current.filter((photo) => photo.id !== id));
        setMessage(room, PHOTO_ERRORS.unreadable);
      }
    }
  };

  const removePhoto = (room: string, id: string) => {
    setMessage(room, '');
    startTransition(() => updateRoom(room, (current) => current.filter((photo) => photo.id !== id)));
  };

  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    setTried(true);
    if (request.success) {
      if (isPending) return;
      if (!visit) {
        if (daysFailed) refetchDays();
        return;
      }
      mutate(
        {
            date: visit.date,
            time: visit.time,
            rooms: request.data.map((room) => ({ ...room, name: requestRoomName(draft, room.name) })),
            customerNote: draft.customerNote,
            place: placeOf(draft),
            businessName: draft.businessName,
            visitAddress: draft.visitAddress,
        },
        { 
            onSuccess: () => navigate(DASHBOARD_HOME_ROUTE),
            // Someone else has it: load the open times again, so the booking steps say so too.
            onError: ({ status }) => {
              if (status === 409) refetchDays();
            },
        }
      )
      return;
    }
    const [roomIndex] = request.error.issues[0].path;
    if (typeof roomIndex !== 'number') return;
    const input = document.getElementById(inputId(roomIndex));
    input?.closest('li')?.scrollIntoView({ block: 'center' });
    input?.focus({ preventScroll: true });
  };

  const { title, accent, body, progress, ready, limits, next, sending } = PHOTOS_COPY;

  return (
    // A file dropped beside a room would otherwise open in the browser and lose the page.
    <main
      aria-labelledby='photos-title'
      onDragOver={(e) => hasFiles(e) && e.preventDefault()}
      onDrop={(e) => hasFiles(e) && e.preventDefault()}
      className='min-h-screen bg-[#FBFAF7]'
    >
      <title>{PHOTOS_META.title}</title>
      <meta name='description' content={PHOTOS_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-4 pt-10 pb-20 lg:grid-cols-[320px_1fr] lg:px-8 lg:py-0 xl:grid-cols-[360px_1fr] xl:gap-x-24'>
        <BookingRail titleId='photos-title' title={title} accent={accent} body={body} progress={progress} current={3} />

        <div className='min-w-0 lg:pt-16 lg:pb-28 short:pt-8'>
          {rooms.length ? (
            <form noValidate onSubmit={submit}>
              <div className='flex justify-between pb-3 text-[14px] text-[#6B655B] motion-safe:animate-item-in'>
                <h2>{PHOTOS_COPY.rooms}</h2>
                <p className={`tabular-nums ${readyCount ? 'font-medium text-[#4E5D41]' : ''}`}>{ready(readyCount, rooms.length)}</p>
              </div>
              {/* The page's top rule doubles as progress: it fills as rooms get their photos. */}
              <div aria-hidden='true' className='relative h-0.5 bg-[#1C1A17]/15'>
                <span
                  className={`absolute inset-0 origin-left bg-[#5E6E4F] motion-safe:transition-[scale] ${EASE}`}
                  style={{ scale: `${readyCount / rooms.length} 1` }}
                />
              </div>
              <p className='py-5 text-[15px] leading-relaxed text-[#6B655B] motion-safe:animate-item-in'>
                {limits}
                {placeOf(draft) === 'WORKPLACE' && <span className='mt-1 block font-medium text-[#1C1A17]'>{PHOTOS_COPY.workplacePrivacy}</span>}
              </p>

              <ul>
                {rooms.map((room, index) => (
                  <RoomPhotos
                    key={room}
                    name={room}
                    count={spaceCount(draft, room)}
                    index={index}
                    photos={photosOf(room)}
                    error={messages[room] || issues.find(({ path }) => path[0] === index)?.message}
                    onAdd={(files) => addPhotos(room, files)}
                    onRemove={(id) => removePhoto(room, id)}
                  />
                ))}
              </ul>

              <p role='alert' className='-mb-8 text-[15px] leading-relaxed text-[#9B3D2E] empty:hidden'>
                {issues.find(({ path }) => !path.length)?.message ?? problem?.text}
                {problem?.link && (
                  <>
                    {' '}
                    <Link to={problem.link.to} className='border-b border-[#9B3D2E]/50 pb-0.5 font-medium transition-colors hover:border-[#9B3D2E]'>{problem.link.label}</Link>
                  </>
                )}
              </p>
              <BookingSubmit pending={isPending}>{isPending ? sending : next}</BookingSubmit>
            </form>
          ) : (
            <NoRooms search={search} />
          )}
        </div>
      </div>
    </main>
  );
};
