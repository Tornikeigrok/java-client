import { useRef, useState, type CSSProperties } from 'react';
import { m, useInView } from 'motion/react';
import { BEFORE_AFTER, BEFORE_AFTER_LABELS, FADE_UP, IN_VIEW, PANTRY_SHELVES, STAGGER, type Photo } from './constants/landing-body-constants';

// The wipe crosses the photo, then the same shelf's line carries on through its row and the words change.
const WIPE = 'motion-safe:duration-[1000ms] motion-safe:ease-[cubic-bezier(0.65,0,0.35,1)] motion-safe:delay-(--wipe)';
const INK = 'motion-safe:duration-[700ms] motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:delay-(--ink)';
const INK_AFTER_MS = 650;
const STAGGER_MS = 220;

// One grid row per shelf, each ending on its board in the photo; the last row is the floor.
const ROWS = [...PANTRY_SHELVES.map((s) => s.board), 100].map((end, i) => `${(end - (PANTRY_SHELVES[i - 1]?.board ?? 0)).toFixed(1)}fr`).join(' ');

// Top and bottom of a shelf's strip of the photo, in %. Cuts run just under each board, where both photos match.
const strip = (i: number) => ({ top: PANTRY_SHELVES[i - 1]?.cut ?? 0, bottom: 100 - PANTRY_SHELVES[i].cut });

const shelfId = (i: number) => `pantry-shelf-${i}`;

function PantryPhoto({ photo, alt = photo.alt }: { photo: Photo; alt?: string }) {
  return (
    <img
      sizes={photo.sizes}
      srcSet={photo.srcSet}
      src={photo.src ?? undefined}
      alt={alt}
      width={photo.width}
      height={photo.height}
      loading='lazy'
      decoding='async'
      draggable={false}
      style={{ objectPosition: photo.objectPosition }}
      className='size-full object-cover'
    />
  );
}

// Both photos share one framing, so each shelf can show "after" on its own. Tapping a strip ticks that shelf's checkbox.
function Pantry({ sorted, delays }: { sorted: boolean[]; delays: CSSProperties[] }) {
  return (
    <div className='relative aspect-[16/10] overflow-hidden rounded-[28px] bg-[#E4DFD4]'>
      <PantryPhoto photo={BEFORE_AFTER.before} />
      {PANTRY_SHELVES.map((shelf, i) => {
        const on = sorted[i];
        const { top, bottom } = strip(i);
        return (
          <div key={shelf.name} style={delays[i]}>
            <div
              className={`pointer-events-none absolute inset-0 motion-safe:transition-[clip-path] ${WIPE}`}
              style={{ clipPath: `inset(${top}% ${on ? 0 : 100}% ${bottom}% 0)` }}
            >
              {/* One download, drawn four times; only the first is described. */}
              <PantryPhoto photo={BEFORE_AFTER.after} alt={i === 0 ? undefined : ''} />
            </div>
            <label htmlFor={shelfId(i)} className='group/strip absolute inset-x-0 cursor-pointer overflow-hidden' style={{ top: `${top}%`, bottom: `${bottom}%` }}>
              {/* The bright edge of the wipe; it rests out of frame on either side. */}
              <span
                className={`absolute inset-y-0 -left-0.5 w-[calc(100%+4px)] border-l-2 border-[#FBFAF7] motion-safe:transition-[translate] ${WIPE}`}
                style={{ translate: on ? '100% 0' : '0 0' }}
                aria-hidden='true'
              />
              <span
                className='absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-[#FBFAF7] px-4 py-2 text-[13px] leading-none font-medium whitespace-nowrap text-[#1C1A17] opacity-0 shadow-[0_4px_18px_rgba(28,26,23,0.25)] transition-opacity duration-300 group-hover/strip:opacity-100'
                aria-hidden='true'
              >
                {on ? BEFORE_AFTER_LABELS.undo : BEFORE_AFTER_LABELS.sort}
              </span>
            </label>
          </div>
        );
      })}
    </div>
  );
}

function ShelfRow({ index, on, delay, onToggle }: { index: number; on: boolean; delay: CSSProperties; onToggle: () => void }) {
  const shelf = PANTRY_SHELVES[index];
  const words = `col-start-1 row-start-1 motion-safe:transition-[opacity,translate,visibility] ${INK}`;
  return (
    <li className='relative' style={delay}>
      <label className='group relative flex h-full cursor-pointer items-end justify-between gap-4 px-2 pt-6 pb-4 lg:pt-0 lg:pr-2 lg:pb-3 lg:pl-8'>
        <input id={shelfId(index)} type='checkbox' checked={on} onChange={onToggle} className='peer sr-only' />
        <span className='min-w-0'>
          <span className='block text-[13px] leading-none text-[#5F594F]'>{shelf.name}</span>{' '}
          <span className='mt-2 grid leading-none whitespace-nowrap'>
            <span className={`self-end text-[22px] font-medium tracking-[-0.035em] text-[#1C1A17] xl:text-[25px] ${words} ${on ? 'invisible -translate-y-2 opacity-0' : ''}`}>
              {shelf.before}
            </span>{' '}
            <span className={`self-end font-serif text-[27px] tracking-[-0.01em] text-[#5E6E4F] italic xl:text-[32px] ${words} ${on ? '' : 'invisible translate-y-2 opacity-0'}`}>
              {shelf.after}
            </span>
          </span>
        </span>
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-500 peer-focus-visible:ring-2 peer-focus-visible:ring-[#5E6E4F] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#FBFAF7] ${
            on ? 'border-[#5E6E4F] bg-[#5E6E4F] text-[#FBFAF7]' : 'border-[#1C1A17]/25 text-[#1C1A17] group-hover:border-[#1C1A17]'
          }`}
          aria-hidden='true'
        >
          <svg viewBox='0 0 24 24' className='size-4' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <path d={on ? 'M20 6 9 17l-5-5' : 'M5 12h14M12 5v14'} />
          </svg>
        </span>
      </label>
      <span className='absolute inset-x-0 bottom-0 h-px bg-[#1C1A17]/15' aria-hidden='true' />
      <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#5E6E4F] motion-safe:transition-[scale] ${INK}`} style={{ scale: on ? '1 1' : '0 1' }} aria-hidden='true' />
    </li>
  );
}

// One pantry, sorted a shelf at a time. On desktop every row stands on a line that continues its shelf out of the photo.
export function BeforeAfter() {
  const photoRef = useRef<HTMLDivElement>(null);
  const inView = useInView(photoRef, { once: true, amount: 0.6 });
  // Until the visitor picks something, the top shelf sorts itself on arrival to show how it works.
  const [picked, setPicked] = useState<boolean[] | null>(null);
  const [together, setTogether] = useState(false);

  const sorted = picked ?? PANTRY_SHELVES.map((_, i) => inView && i === 0);
  const count = sorted.filter(Boolean).length;
  const allSorted = count === PANTRY_SHELVES.length;

  const toggle = (index: number) => {
    setTogether(false);
    setPicked(sorted.map((on, i) => (i === index ? !on : on)));
  };
  const toggleAll = () => {
    setTogether(true);
    setPicked(sorted.map(() => !allSorted));
  };

  // All at once runs top to bottom. Only sorting waits for the wipe; undoing answers straight away.
  const delays = sorted.map((on, i) => {
    const wipe = together ? i * STAGGER_MS : 0;
    return { '--wipe': `${wipe}ms`, '--ink': `${wipe + (on ? INK_AFTER_MS : 0)}ms` } as CSSProperties;
  });

  return (
    <section aria-labelledby='before-after-title' className='mx-auto max-w-7xl px-4'>
      <m.div {...IN_VIEW} variants={STAGGER} className='flex flex-wrap items-end justify-between gap-6 px-2 lg:px-6'>
        <div>
          <m.p variants={FADE_UP} className='text-[13px] font-semibold tracking-[0.18em] text-[#5E6E4F] uppercase'>
            {BEFORE_AFTER.eyebrow}
          </m.p>
          <m.h2 id='before-after-title' variants={FADE_UP} className='mt-4 text-[44px] leading-[0.95] font-medium tracking-[-0.045em] text-[#1C1A17] sm:text-[52px] lg:text-[56px]'>
            {BEFORE_AFTER.title}{' '}
            <br />
            <em className='font-serif font-normal tracking-[-0.01em] text-[#5E6E4F]'>{BEFORE_AFTER.accent}</em>
          </m.h2>
        </div>
        <m.p variants={FADE_UP} className='max-w-xs text-[17px] leading-relaxed text-[#2E2B26]'>
          {BEFORE_AFTER.body}
        </m.p>
      </m.div>

      <m.div {...IN_VIEW} variants={FADE_UP} className='mt-12 grid lg:mt-16 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_max(380px,40vw-14rem)]'>
        <div ref={photoRef}>
          <Pantry sorted={sorted} delays={delays} />
        </div>

        <div className='grid lg:grid-rows-(--rows)' style={{ '--rows': ROWS } as CSSProperties}>
          <ul aria-label={BEFORE_AFTER_LABELS.shelves} className='grid lg:row-span-4 lg:grid-rows-subgrid'>
            {PANTRY_SHELVES.map((shelf, i) => (
              <ShelfRow key={shelf.name} index={i} on={sorted[i]} delay={delays[i]} onToggle={() => toggle(i)} />
            ))}
          </ul>
          <div className='flex items-end justify-between gap-4 px-2 pt-6 text-[15px] lg:pt-0 lg:pl-8'>
            <p aria-live='polite' className='text-[#4A463F] tabular-nums'>
              {count} of {PANTRY_SHELVES.length} {BEFORE_AFTER_LABELS.sorted}
            </p>
            <button type='button' onClick={toggleAll} className='cursor-pointer border-b border-[#1C1A17]/40 pb-0.5 text-[#1C1A17] transition-colors hover:border-[#1C1A17]'>
              {allSorted ? BEFORE_AFTER_LABELS.reset : BEFORE_AFTER_LABELS.sortAll}
            </button>
          </div>
        </div>
      </m.div>
    </section>
  );
}
