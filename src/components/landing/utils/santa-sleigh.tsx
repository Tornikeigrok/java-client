// Three reindeer, evenly spaced, each a little higher than the one behind.
const REINDEER = [
  [70, 9],
  [104, 5],
  [138, 1],
];

// Small silhouette of Santa's sleigh flying to the right. Decorative; colours come from the site's ink with two red accents.
export function SantaSleigh({ className = '' }: { className?: string }) {
  return (
    <svg viewBox='0 0 180 52' className={className} fill='none' stroke='#4A4F58' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      {/* Reins */}
      <path d='M34 25 Q60 27 90 21 T124 17 T158 13' strokeWidth='0.7' />
      {/* Sack, then Santa: body, arm, head, beard, hat */}
      <path d='M5 27 C1 17 6 10 12 11 C19 12 20 20 18 28 Z' fill='#4A4F58' strokeWidth='1' />
      <path d='M17 31 C16 21 20 17 25 17 C30 17 32 23 32 31 Z' fill='#B3312C' stroke='none' />
      <path d='M26 22 L34 25' stroke='#B3312C' strokeWidth='3.4' />
      <circle cx='25.5' cy='13.5' r='3.6' fill='#E9C3A6' stroke='none' />
      <path d='M22.5 14.5 Q26 14 29.5 14.5 Q30 20 26.5 20.5 Q22.5 19.5 22.5 14.5 Z' fill='#fff' stroke='none' />
      <path d='M21.6 11.6 Q22 6 26 6 Q29 7 29.4 11.6 Z M25 6.2 Q19 5.5 17.4 10.4 L23 9.5 Z' fill='#B3312C' stroke='none' />
      <path d='M21.6 11.8 H29.4' stroke='#fff' strokeWidth='1.9' />
      <circle cx='17.4' cy='10.8' r='1.4' fill='#fff' stroke='none' />
      {/* Sleigh and its runner */}
      <path d='M2 23 C1 33 5 38 13 38 H34 C42 38 45 32 43 26 C42 23.5 38.5 24.5 39.5 27 C37 31 32 30 28 30 H17 C10 30 8 26 7 22 C6 19.5 2.5 20 2 23 Z' fill='#4A4F58' strokeWidth='0.8' />
      <path d='M12 38 V43 M32 38 V43 M3 43 H42 C49 43 51 37 47 34.5' strokeWidth='1.6' />
      {REINDEER.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {/* Body with neck, head and ear, then legs at a gallop, then antlers */}
          <path d='M2 18 C4 14 9 14.5 14 15 C18 15 20 12 22 8 C23 5.5 26 5.5 28 7 L32 9.6 C32.6 11 31 12 29 11.6 L26 11.6 C25.4 16 24 20 20 22 C15 23.5 10 22 6 22.4 C3 23 1 21 2 18 Z' fill='#4A4F58' strokeWidth='0.5' />
          <path d='M2.6 17.6 L0 15.6' strokeWidth='1.8' />
          <path d='M5 21 L1.5 25.5 L-3 28.5 M7.5 21.5 L6 27 L1.5 31 M19.5 20.5 L25.5 22.5 L27 27 M17.5 21.5 L22 25.5 L22 30' strokeWidth='1.6' />
          <path d='M24 6.5 C22 4 20 3.5 18.5 0 M21.4 4 L17.6 4.4 M25 6 C25 3 24 1.5 25 -1 M24.6 2.4 L27.4 0.4' strokeWidth='1' />
          {i === REINDEER.length - 1 && <circle cx='32.2' cy='10' r='1.6' fill='#D0342C' stroke='none' />}
        </g>
      ))}
    </svg>
  );
}
