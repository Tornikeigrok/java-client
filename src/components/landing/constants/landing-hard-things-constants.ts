// Copy + data for "The hard things": six items people get stuck on, the one question that settles each, and the rule for either answer.

export const HARD_THINGS_HEADING = {
  eyebrow: 'How to declutter',
  title: 'The hard things,',
  accent: 'decided.',
  aside: 'Six things almost every home gets stuck on, and the one question a professional organizer asks about each.',
};

export const HARD_THINGS_LABELS = {
  shelf: 'Things to decide on',
  blank: 'Answer, and we’ll fill in the tag.',
  home: 'Where it goes',
  next: 'Next',
  decided: 'decided',
  done: 'All six decided. A visit works the same way, one shelf at a time.',
};

export const ANSWERS = ['yes', 'no'] as const;
export type Answer = (typeof ANSWERS)[number];
export const ANSWER_LABELS: Record<Answer, string> = { yes: 'Yes', no: 'No' };

// verdict = the word on the tag, keep it short: it also hangs under the shelf.
type Verdict = { verdict: string; rule: string; home: string };

// Drawings live in /public/hard-things: square, transparent, standing on the bottom edge. Any image of that shape can replace one.
export const HARD_THINGS: ({ name: string; image: string; question: string } & Record<Answer, Verdict>)[] = [
  {
    name: 'Jeans that don’t fit',
    image: '/hard-things/jeans.svg',
    question: 'Would you buy them again today?',
    yes: { verdict: 'Keep one', rule: 'Keep the single pair you love most and put a date on it. If it hasn’t been worn by then, it goes.', home: 'Top shelf, boxed and dated' },
    no: { verdict: 'Donate', rule: 'A closet should fit the person who lives there now. Pass them on while someone can still enjoy them.', home: 'Donation bag, out this week' },
  },
  {
    name: 'The box of cables',
    image: '/hard-things/cables.svg',
    question: 'Can you name what each one is for?',
    yes: { verdict: 'Label it', rule: 'Keep one per device, plus a spare for anything you charge daily. Coil it, tie it, write its name on it.', home: 'One shallow drawer, divided' },
    no: { verdict: 'Recycle', rule: 'If nobody at home can name it, nobody will miss it. Cables belong in e-waste, never in the bin.', home: 'Local e-waste drop-off' },
  },
  {
    name: 'The gift you never liked',
    image: '/hard-things/gift.svg',
    question: 'Would you miss it if it were gone?',
    yes: { verdict: 'Show it', rule: 'Then it deserves better than a cupboard. Put it where you’ll see it, and move something else out.', home: 'An open shelf, on its own' },
    no: { verdict: 'Pass it on', rule: 'A gift has done its job the day it’s given. Keep the thought and let someone else enjoy the thing.', home: 'A friend, or the donation bag' },
  },
  {
    name: 'The kids’ drawings',
    image: '/hard-things/drawings.svg',
    question: 'Would you hang it on the wall?',
    yes: { verdict: 'Frame it', rule: 'Use one frame that opens from the front. When a new favourite goes in, the last one moves to the folder.', home: 'One frame, always changing' },
    no: { verdict: 'Photograph', rule: 'Take a picture, then choose ten originals a year together. Ten get looked at. Two hundred get stored.', home: 'One flat folder per child' },
  },
  {
    name: 'Old paperwork',
    image: '/hard-things/paperwork.svg',
    question: 'Would it be hard to replace?',
    yes: { verdict: 'File it', rule: 'Certificates, deeds, wills and tax records stay. Give each its own folder, with nothing filed under “misc”.', home: 'One labelled, fire-safe box' },
    no: { verdict: 'Shred', rule: 'Most statements and manuals are online. Check that yours are, then shred anything with your name on it.', home: 'Shredder, then paper recycling' },
  },
  {
    name: 'The “just in case” spares',
    image: '/hard-things/duplicates.svg',
    question: 'Do you ever use two at once?',
    yes: { verdict: 'Keep two', rule: 'Count what you use on your busiest day. That’s your number, and everything past it is just storage.', home: 'Within reach of the stove' },
    no: { verdict: 'Keep the best', rule: 'You already reach for the same one every time. Keep that one and let the understudies go.', home: 'Front of the drawer' },
  },
];
