import type { CSSProperties } from 'react';

export type Bulb = [x: number, y: number];

// Every other bulb of a string as one element, so the two halves (0 and 1) can take turns glowing. It is cropped to the bulbs
// it holds, so its graphics layer stays small. Bulbs are in % of the parent; `dot` is the bulb's radius as a CSS length.
export function stringLights(bulbs: Bulb[], half: 0 | 1, dot: string, delay = 0): CSSProperties {
  const on = bulbs.filter((_, i) => i % 2 === half);
  const xs = on.map(([x]) => x);
  const ys = on.map(([, y]) => y);
  // Margin around the outer bulbs so their halos aren't cut off.
  const [left, top] = [Math.min(...xs) - 2, Math.min(...ys) - 5];
  const [width, height] = [Math.max(...xs) + 2 - left, Math.max(...ys) + 5 - top];
  const size = (times: number) => `calc(${dot} * ${times})`;
  return {
    left: `${left}%`,
    top: `${top}%`,
    width: `${width}%`,
    height: `${height}%`,
    backgroundImage: on
      .map(([x, y]) => `radial-gradient(circle at ${(((x - left) / width) * 100).toFixed(1)}% ${(((y - top) / height) * 100).toFixed(1)}%, #fff6dc ${dot}, rgba(255,196,92,0.75) ${size(2)}, rgba(255,176,70,0.25) ${size(4)}, transparent ${size(7)})`)
      .join(', '),
    // Half a cycle of animate-twinkle apart, plus the string's own offset.
    animationDelay: `${-3.2 * half + delay}s`,
  };
}
