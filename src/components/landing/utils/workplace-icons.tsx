const ICONS = {
  desk: ['M4 22H60', 'M9 22V45', 'M40 22V45H56V22Z', 'M40 33H56', 'M46 27.5H50M46 39H50', 'M14 4H36V17H14Z', 'M25 17V22'],
  meeting: ['M18 24H46', 'M32 24V45M25 45H39', 'M26 24V15H38V24Z', 'M8 14L11 32H20L21 45M11 32L9 45', 'M56 14L53 32H44L43 45M53 32L55 45'],
  cabinet: ['M19 3H45V45H19Z', 'M19 17H45', 'M19 31H45', 'M29 10H35M29 24H35M29 38H35'],
  cup: ['M14 20H44V32C44 38 40 41 35 41H23C18 41 14 38 14 32Z', 'M44 24H48C51.5 24 53 26 53 28.5S51.5 33 48 33H44', 'M10 45H48', 'M22 13C20 10 24 8 22 4', 'M29 13C27 10 31 8 29 4', 'M36 13C34 10 38 8 36 4'],
  bell: ['M8 38H56V45H8Z', 'M12 38C12 26 21 18 32 18S52 26 52 38Z', 'M32 18V12', 'M27 12H37'],
  lockers: ['M14 3H50V45H14Z', 'M26 3V45', 'M38 3V45', 'M18 10H22M30 10H34M42 10H46', 'M22 24V29M34 24V29M46 24V29'],
  bookshelf: ['M12 3H52V45H12Z', 'M12 24H52', 'M18 24V10M23 24V10M28 24V13', 'M34 24L39 11', 'M18 45V35H32V45', 'M40 45V31H46V45'],
  supplies: ['M10 3V45', 'M54 3V45', 'M10 20H54', 'M10 38H54', 'M16 20V9H28V20Z', 'M34 20V13H40V20ZM44 20V13H50V20Z', 'M18 38V27H26V38Z', 'M32 38V29H48V38Z'],
  boxes: ['M20 5H44V24H20Z', 'M8 26H31V45H8Z', 'M33 26H56V45H33Z', 'M29 5V11H35V5', 'M16 26V32H23V26', 'M41 26V32H48V26'],
  rack: ['M10 8H54', 'M14 8V45M9 45H19', 'M50 8V45M45 45H55', 'M24 8V12L18 17V35H30V17L24 12', 'M40 8V12L34 17V31H46V17L40 12'],
  register: ['M12 28H52V45H12Z', 'M20 28V16H44V28Z', 'M27 16V5H37V16Z', 'M26 22H38', 'M28 37H36'],
  board: ['M8 6H56V34H8Z', 'M22 34L18 45', 'M42 34L46 45', 'M16 15H34', 'M16 22H27'],
  pencils: ['M20 24H44L42 45H22Z', 'M25 24V9L28 3L31 9V24Z', 'M36 24L39 9L44 10L41 24Z'],
  bins: ['M10 27H54L51 45H13Z', 'M26 33H38V38H26Z', 'M15 27V9H49V27Z', 'M27 15H37'],
};

const ERASE_AFTER_MS = 220;

export type WorkplaceIconName = keyof typeof ICONS;

const LEFT_EDGE: Record<WorkplaceIconName, number> = {
  desk: 4,
  meeting: 8,
  cabinet: 19,
  cup: 10,
  bell: 8,
  lockers: 14,
  bookshelf: 12,
  supplies: 10,
  boxes: 8,
  rack: 9,
  register: 12,
  board: 8,
  pencils: 20,
  bins: 10,
};

export function WorkplaceIcon({ name, drawn, delay }: { name: WorkplaceIconName; drawn: boolean; delay: number }) {
  return (
    <svg viewBox={`${LEFT_EDGE[name] - 0.8} 0 64 45`} className='aspect-[64/45] h-11 w-auto shrink-0 overflow-visible text-[#4E5D41] [stroke-width:1.6] lg:h-(--icon-height) lg:[stroke-width:1.05]' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      {ICONS[name].map((d, i) => (
        <path
          key={d}
          d={d}
          fill={d.includes('Z') ? '#FBFAF7' : 'none'}
          fillOpacity={drawn ? 0.75 : 0}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={drawn ? 0 : 1}
          className={`motion-safe:transition-[stroke-dashoffset,fill-opacity] ${drawn ? 'motion-safe:duration-900 motion-safe:ease-[cubic-bezier(0.65,0,0.35,1)]' : 'motion-safe:duration-0'}`}
          style={{ transitionDelay: `${drawn ? delay + i * 60 : ERASE_AFTER_MS}ms` }}
        />
      ))}
    </svg>
  );
}
