import { LETTER_SORT } from '../constants/landing-body-constants';

const { glideMs, leaveMs, riseMs, riseAfterMs, gapMs, arc } = LETTER_SORT;

export function sortLetters(from: HTMLElement, to: HTMLElement) {
  if (!to.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const read = (word: HTMLElement) =>
    Array.from(word.children, (slot) => ({ slot, glyph: slot.firstElementChild!, letter: slot.textContent, left: slot.getBoundingClientRect().left }));
  const leaving = read(from);
  const arriving = read(to);
  const sameType = from.dataset.type === to.dataset.type;
  const running: Animation[] = [];

  arriving.forEach(({ slot, glyph, letter, left }, i) => {
    const match = sameType ? leaving.findIndex((old) => old.letter === letter) : -1;
    if (match === -1) {
      running.push(
        glyph.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], {
          duration: riseMs,
          delay: riseAfterMs + i * gapMs,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'backwards',
        }),
      );
      return;
    }
    const [{ left: start }] = leaving.splice(match, 1);
    const distance = start - left;
    const lift = distance > 0 ? -arc : arc;
    running.push(
      slot.animate([{ translate: `${distance}px 0` }, { translate: '0 0' }], { duration: glideMs, easing: 'cubic-bezier(0.65, 0, 0.15, 1)' }),
      slot.animate([{ transform: 'none' }, { transform: `translateY(${lift}em)`, offset: 0.4 }, { transform: 'none' }], { duration: glideMs, easing: 'ease-in-out' }),
    );
  });

  leaving.forEach(({ glyph }, i) => {
    running.push(
      glyph.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'translateY(-110%)', opacity: 1 },
        ],
        { duration: leaveMs, delay: i * gapMs, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'backwards' },
      ),
    );
  });

  return () => running.forEach((animation) => animation.cancel());
}
