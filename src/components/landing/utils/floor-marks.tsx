import {
  HERO_CLOSING_IN_MS,
  HERO_FLOOR_CLOSINGS,
  HERO_FLOOR_NOTES,
  HERO_HOUSE,
  HERO_MARK_IN_MS,
  HERO_MARK_LEADER_X,
  HERO_MARK_NOTE_AFTER_MS,
  HERO_MARK_STAGGER_MS,
  type FloorNote,
  type HouseLayer,
} from '../constants/landing-hero-constants';

const markPath = (layer: HouseLayer, outline: FloorNote['outline'], y: number, side: 'desktop' | 'mobile') => {
  const left = (layer.left / 100) * HERO_HOUSE.width;
  const top = (layer.top / 100) * HERO_HOUSE.height;
  const points = outline.map(([px, py]) => [px + left, py + top]);
  const [startX, startY] = points[0];
  const noteY = (y / 100) * HERO_HOUSE.height;
  const reach = Math.abs(startY - noteY);
  const elbowX = side === 'mobile' ? startX + reach : startX - reach;
  return `M${[...points, points[0], [elbowX, noteY], [HERO_MARK_LEADER_X[side], noteY]].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;
};

const startAt = (outline: FloorNote['outline'], from: number) => [...outline.slice(from), ...outline.slice(0, from)];

const MARKS = HERO_HOUSE.layers.map((layer) => ({
  name: layer.name,
  marks: HERO_FLOOR_NOTES.filter((note) => note.layer === layer.name).map((note, i) => ({
    ...note,
    path: markPath(layer, note.outline, note.y, 'desktop'),
    mobilePath: markPath(layer, startAt(note.outline, note.mobile.from), note.mobile.y, 'mobile'),
    start: HERO_MARK_IN_MS + i * HERO_MARK_STAGGER_MS,
  })),
}));

export function FloorMarks({ layer, active, isMobile }: { layer: HouseLayer; active: boolean; isMobile: boolean }) {
  const marks = MARKS.find(({ name }) => name === layer.name)?.marks ?? [];
  const closing = HERO_FLOOR_CLOSINGS.find((c) => c.layer === layer.name);
  return (
    <>
      <div
        className={`absolute inset-0 motion-safe:transition-opacity ${active ? 'opacity-70 duration-[900ms]' : 'duration-200'}`}
        style={{ transitionDelay: active ? `${HERO_CLOSING_IN_MS}ms` : '0ms' }}
      >
        <svg
          viewBox={`0 0 ${HERO_HOUSE.width} ${HERO_HOUSE.height}`}
          className={`absolute inset-0 size-full overflow-visible [stroke-width:5.5] md:[stroke-width:2.8] motion-safe:transition-opacity motion-safe:duration-200 ${active ? '' : 'opacity-0'}`}
          fill='none'
          stroke='#FBFAF7'
          strokeLinejoin='round'
        >
          {marks.map(({ title, path, mobilePath, start }) => (
            <path
              key={title}
              d={isMobile ? mobilePath : path}
              pathLength={1}
              strokeDasharray='1 1'
              className={`motion-safe:transition-[stroke-dashoffset] motion-safe:ease-[cubic-bezier(0.45,0,0.2,1)] ${
                active ? 'motion-safe:duration-[750ms] [stroke-dashoffset:0]' : 'motion-safe:duration-0 [stroke-dashoffset:1]'
              }`}
              style={{ transitionDelay: active ? `${start}ms` : '200ms' }}
            />
          ))}
        </svg>
      </div>
      {marks.map(({ title, text, y, mobile, start }) => (
        <div
          key={title}
          className={`absolute -translate-y-1/2 bg-[#FBFAF7] whitespace-nowrap ${isMobile ? '-right-2 w-27 rounded-md px-1.5 py-1' : '-left-10 w-36 rounded-lg px-3 py-2'} shadow-[0_6px_20px_rgba(28,26,23,0.18)] motion-safe:transition-opacity ${
            active ? 'opacity-100 duration-[450ms]' : 'opacity-0 duration-200'
          }`}
          style={{ top: `${isMobile ? mobile.y : y}%`, transitionDelay: active ? `${start + HERO_MARK_NOTE_AFTER_MS}ms` : '0ms' }}
        >
          <p className={`font-serif leading-none tracking-[-0.01em] text-[#1C1A17] ${isMobile ? 'text-[13px]' : 'text-[17px]'}`}>{title}</p>
          <p className={`text-[#4A463F] ${isMobile ? 'mt-0.5 text-[10px] leading-none' : 'mt-1 hidden text-[12px] leading-tight xl:block'}`}>{text}</p>
        </div>
      ))}
      {!isMobile && closing && (
        <div
          className={`absolute right-0 -translate-y-1/2 rounded-2xl bg-[#FBFAF7] px-5 py-4 whitespace-nowrap shadow-[0_12px_32px_rgba(28,26,23,0.16)] motion-safe:transition-opacity ${
            active ? 'opacity-100 duration-500' : 'opacity-0 duration-200'
          }`}
          style={{ top: `${closing.y}%`, transitionDelay: active ? `${HERO_CLOSING_IN_MS}ms` : '0ms' }}
        >
          <p className='font-serif text-[20px] leading-none tracking-[-0.01em] text-[#1C1A17] xl:text-[26px]'>{closing.title}</p>
          <p className='mt-2 text-[13px] leading-snug text-[#4A463F]'>{closing.text}</p>
        </div>
      )}
    </>
  );
}
