const MOTE = 'radial-gradient(closest-side, #fffdf2 30%, rgba(255,214,130,0.7) 50%, transparent)';

export type Mote = [x: number, y: number, size: number, seconds: number];

export function Motes({ motes }: { motes: Mote[] }) {
  return motes.map(([x, y, size, seconds], i) => (
    <div
      key={x}
      className='absolute aspect-square animate-mote'
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, backgroundImage: MOTE, animationDuration: `${seconds}s`, animationDelay: `${-1.7 * i}s` }}
    />
  ));
}
