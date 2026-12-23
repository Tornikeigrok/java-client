// Copy + data for the pricing section: an interactive floor plan with a live price label.

export const PRICING_HEADING = {
  eyebrow: 'Pricing',
  title: 'Draw your visit,',
  accent: 'see the price.',
  aside: 'Tap the rooms you want organized. The price keeps up.',
};
export const PRICING_NOTE = { text: 'Not sure which rooms? Your free walkthrough will tell you.', link: 'How it works', href: '#how-it-works' };
export const RECURRING_DISCOUNT_LABEL = 'Save 15%';
export const BILLING = [
  { label: 'Recurring', recurring: true },
  { label: 'One-time', recurring: false },
];

// Smallest first: a visit gets the first plan whose maxSpaces fits the number of rooms picked.
export const PRICING_PLANS: {
  name: string;
  spaces: string;
  maxSpaces: number;
  oneTime: string;
  recurring: string | null;
  features: string[];
}[] = [
  {
    name: 'Single space',
    spaces: '1 space',
    maxSpaces: 1,
    oneTime: '$189',
    recurring: '$160',
    features: ['One space, up to 4 hours', 'Editing done with you', 'Labels and dividers included'],
  },
  {
    name: 'Reset',
    spaces: '2–3 spaces',
    maxSpaces: 3,
    oneTime: '$449',
    recurring: '$382',
    features: ['Up to 3 spaces', 'Follow-up visit included', 'Same organizer every time', 'Labels and dividers included'],
  },
  {
    name: 'Whole home',
    spaces: '4+ spaces',
    maxSpaces: Infinity,
    oneTime: '$1,249',
    recurring: null,
    features: ['All rooms and storage', 'Donation drop-off', 'Container shopping on request'],
  },
];

export const VISIT_LABEL = {
  eyebrow: 'Your visit',
  empty: 'Pick a room',
  emptyBody: 'Tap any room on the plan to see its price.',
  wholeHome: 'Every room is included.',
  noRecurring: 'One-time price',
  selectAll: 'Select every room',
  clear: 'Clear the plan',
  book: 'Book',
  bookEmpty: 'Book a visit',
};

// ---- Floor plan ----
// All shapes are in the plan's own units (PLAN_SIZE), drawn as SVG.
export const PLAN_SIZE = { width: 600, height: 480 };

// [x, y, width, height]
type Box = [number, number, number, number];
// fixed = furniture that stays put; items = the things that get tidied into place.
export type PlanRoom = { name: string; box: Box; fixed: Box[]; items: Box[] };

const row = (count: number, [x, y, w, h]: Box, stepX: number, stepY = 0) =>
  Array.from({ length: count }, (_, i): Box => [x + i * stepX, y + i * stepY, w, h]);

export const PLAN_ROOMS: PlanRoom[] = [
  { name: 'Closet', box: [0, 0, 150, 200], fixed: [], items: [...row(7, [22, 60, 10, 46], 16), ...row(4, [16, 158, 24, 24], 29)] },
  {
    name: 'Bedroom',
    box: [150, 0, 250, 200],
    fixed: [[214, 52, 90, 108]],
    items: [[222, 60, 34, 20], [262, 60, 34, 20], [181, 56, 24, 24], [313, 56, 24, 24], [234, 168, 50, 16]],
  },
  {
    name: 'Bathroom',
    box: [400, 0, 200, 200],
    fixed: [[528, 52, 54, 128], [420, 52, 92, 28]],
    items: [...row(5, [427, 59, 12, 14], 17), ...row(3, [462, 142, 42, 10], 0, 15)],
  },
  {
    name: 'Living room',
    box: [0, 200, 260, 280],
    fixed: [[44, 416, 140, 44], [84, 350, 62, 36]],
    items: [...row(7, [214, 222, 28, 15], 0, 21), ...row(3, [52, 424, 32, 28], 46), [98, 358, 34, 20]],
  },
  { name: 'Entryway', box: [260, 200, 120, 280], fixed: [[284, 372, 72, 40]], items: [...row(5, [274, 262, 28, 12], 0, 20), [342, 248, 24, 24]] },
  {
    name: 'Kitchen',
    box: [380, 200, 220, 165],
    fixed: [[554, 214, 32, 138], [436, 268, 92, 36]],
    items: [...row(4, [444, 278, 14, 16], 21), ...row(5, [562, 222, 16, 16], 0, 26)],
  },
  { name: 'Pantry', box: [380, 365, 220, 115], fixed: [], items: [...row(7, [402, 412, 20, 20], 26), ...row(7, [402, 444, 20, 20], 26)] },
];
export const PLAN_START = ['Kitchen', 'Pantry'];

export const PLAN_OUTER_WALL = 'M294 478H2V2H598V478H346';
export const PLAN_INNER_WALLS =
  'M150 0V138M150 186V200M400 0V138M400 186V200M0 200H318M366 200H600M260 200V398M260 446V480M380 200V288M380 336V480M380 365H396M444 365H600';
// Quarter-circle swing of each door, and the windows let into the outer wall.
export const PLAN_DOORS =
  'M150 138H198A48 48 0 0 1 150 186M400 138H448A48 48 0 0 1 400 186M318 200V152A48 48 0 0 1 366 200M260 398H212A48 48 0 0 0 260 446M380 336H332A48 48 0 0 1 380 288M396 365V317A48 48 0 0 1 444 365M294 480V428A52 52 0 0 1 346 480';
export const PLAN_WINDOWS = 'M230 2H320M2 290V386M598 240V324M500 478H560';
