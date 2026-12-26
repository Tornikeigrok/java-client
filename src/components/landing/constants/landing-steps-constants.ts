export const STEP_SCENES = ['pile', 'plan', 'shelf'] as const;
export type StepScene = (typeof STEP_SCENES)[number];

export const SCENE_SIZE = { width: 160, height: 116 };

export const SHELF_FRAME = 'M20 116V4H140V116M20 42H140M20 79H140';

const LINEN = 'M3 0H31A3 3 0 0 0 31 -6H3A3 3 0 0 0 3 0Z';
const JAR = 'M2 0H13A2 2 0 0 0 15 -2V-16A3 3 0 0 0 12 -19H3A3 3 0 0 0 0 -16V-2A2 2 0 0 0 2 0ZM3 -19V-23H12V-19';

export const BELONGINGS = [
  { name: 'box', d: 'M0 0V-26H46V0ZM15 -10V-18H31V-10Z', tone: '#DDE3D3', pile: 'translate(56 116)', shelf: 'translate(82 116)' },
  { name: 'basket', d: 'M0 -22H36L32 0H4ZM1.5 -14H34.5', tone: '#C9D3BC', pile: 'translate(14 84.5) rotate(79.7)', shelf: 'translate(30 116)' },
  { name: 'linen-1', d: LINEN, tone: '#FBFAF7', pile: 'translate(36 116)', shelf: 'translate(30 79)' },
  { name: 'linen-2', d: LINEN, tone: '#DDE3D3', pile: 'translate(40 110) rotate(-14)', shelf: 'translate(30 73)' },
  { name: 'book-1', d: 'M0 0V-26H8V0Z', tone: '#5E6E4F', pile: 'translate(98 90) rotate(-90)', shelf: 'translate(30 42)' },
  { name: 'book-2', d: 'M0 0V-22H8V0Z', tone: '#FBFAF7', pile: 'translate(110 116) rotate(-20)', shelf: 'translate(38 42)' },
  { name: 'book-3', d: 'M0 0V-28H8V0Z', tone: '#C9D3BC', pile: 'translate(152 116) rotate(-90)', shelf: 'translate(46 42)' },
  { name: 'jar-1', d: JAR, tone: '#C9D3BC', pile: 'translate(128 93) rotate(90)', shelf: 'translate(92 79)' },
  { name: 'jar-2', d: JAR, tone: '#FBFAF7', pile: 'translate(76 82) rotate(5)', shelf: 'translate(113 79)' },
  {
    name: 'plant',
    d: 'M2 0H14L16 -12H0ZM8 -12C8 -20 4 -25 -1 -26C-1 -19 2 -14 8 -12C8 -22 12 -28 18 -29C18 -20 14 -14 8 -12',
    tone: '#C9D3BC',
    pile: 'translate(17 87.5) rotate(-20.5)',
    shelf: 'translate(108 42)',
  },
];
