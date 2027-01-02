import type { VisitorService } from '@/components/contact/constants/contact-constants';
import { CONTACT_ROUTE, quoteRoute } from '@/components/dashboard/constants/dashboard-header-constants';
import { DEPOSIT } from '@/constants/deposit';
import { PAGE_META } from '@/constants/page-meta';
import { HOME_BASE, SERVICE_AREA } from '@/constants/service-area';
import { CLOSET_STARTING_PRICE, KITCHEN_STARTING_PRICE, homeServiceRoute, type HomeServiceSlug } from '@/constants/services';
import type { ServiceContent } from './service-page-constants';

const EYEBROW = `${HOME_BASE} & Rockville, MD`;

const SHARED = {
  contact: { label: 'Ask us a question', to: CONTACT_ROUTE },
  stepsHeading: { title: 'From photos', accent: 'to finished.' },
};

const quoteCta = (service: VisitorService) => ({ label: 'Get a free quote', to: quoteRoute(service) });

const HOME_LINK = { label: 'See everything we organize', to: '/' };

const QUOTE_STEP = {
  title: 'See your price first',
  body: `We aim to reply with a quote within 48 hours. If it suits you, a ${DEPOSIT} deposit confirms your visit and counts toward your total.`,
};

export const HOME_SERVICES: Record<HomeServiceSlug, ServiceContent> = {
  'closet-organizing': {
    ...SHARED,
    cta: quoteCta('Closet'),
    name: 'Closet organizing',
    route: homeServiceRoute('closet-organizing'),
    meta: PAGE_META['closet-organizing'],
    hero: {
      eyebrow: EYEBROW,
      title: 'Closet organizing,',
      accent: 'piece by piece.',
      body: `Our closet organizing services cover closets, wardrobes and drawers in ${SERVICE_AREA}. You choose what stays, and we arrange it so you can see what you own and reach what you wear.`,
    },
    placesHeading: { title: 'Every closet', accent: 'you open.' },
    places: [
      {
        name: 'Bedroom closets',
        body: 'Walk-in or reach-in, arranged around what you wear most.',
        spaces: ['Hanging clothes grouped by type', 'Shoes, bags and accessories', 'Off-season pieces stored up high'],
      },
      {
        name: 'Dressers & drawers',
        body: 'Folded so you can see everything at once, not only the top layer.',
        spaces: ['Everyday clothes folded upright', 'Socks, underwear and sleepwear', 'Nightstands and small drawers'],
      },
      {
        name: 'Kids’ closets',
        body: 'Low shelves and simple groups, so children can find things and help put them back.',
        spaces: ['Current sizes within reach', 'Outgrown clothes set aside', 'Next sizes boxed and labeled'],
      },
      {
        name: 'Linen & coat closets',
        body: 'The closets everyone in the house uses, with a clear place for each thing.',
        spaces: ['Towels and bedding stacked by set', 'Coats, boots and umbrellas', 'Spare toiletries grouped together'],
      },
    ],
    steps: [
      { title: 'Show us the closet', body: 'Choose Home when you book, pick Closet and a time, and send one or two photos. There’s no need to tidy it first.' },
      QUOTE_STEP,
      { title: 'We edit it with you', body: 'Your organizer goes through the closet with you, then folds, groups and arranges what you keep.' },
    ],
    limits: {
      title: 'What isn’t included',
      body: 'So you know before you book.',
      items: [
        'Building or installing closet systems, shelves or rods',
        'Laundry, ironing and clothing repairs',
        'Appraising or selling clothes, bags or jewelry',
        'Hauling away or delivering donations',
      ],
    },
    faqHeading: { eyebrow: 'Questions', title: 'Before you', accent: 'open the door.', aside: 'What people ask before they book a closet organizer.' },
    faqs: [
      { q: 'How much does a closet organizer cost?', a: `Closet and drawer visits start at ${CLOSET_STARTING_PRICE}. Your price depends on the size of the closet, how full it is and the time it needs. Send photos and we’ll reply with a free quote.` },
      { q: 'Will I have to get rid of my clothes?', a: 'No. We go through them with you and ask questions that make it easier to decide, but every decision is yours. If you want to keep it, we find a place for it.' },
      { q: 'Do you install closet systems?', a: 'No. We work with the shelves, rods and drawers you already have. If you’re having a new system installed, book us for after it’s finished.' },
      { q: 'Can you organize more than one closet?', a: 'Yes. Pick Closet when you book, tell us in the note how many you have, and send photos of the fullest ones, so your quote covers them all.' },
      { q: 'Should I empty the closet before you come?', a: 'No, leave it as it is. Seeing how you use it helps us arrange it. Please just put away cash and jewelry before we arrive.' },
    ],
    closing: { title: 'Your closet,', accent: 'in order.', body: `Visits start at ${CLOSET_STARTING_PRICE}. Send a few photos to see your price.`, home: HOME_LINK },
  },

  'kitchen-pantry-organizing': {
    ...SHARED,
    cta: quoteCta('Kitchen & pantry'),
    name: 'Kitchen and pantry organizing',
    route: homeServiceRoute('kitchen-pantry-organizing'),
    meta: PAGE_META['kitchen-pantry-organizing'],
    hero: {
      eyebrow: EYEBROW,
      title: 'Kitchen & pantry organizing,',
      accent: 'made for cooking.',
      body: `Our kitchen and pantry organizing services cover homes across ${SERVICE_AREA}. Cabinets, drawers and shelves are set up around how you cook, so what you use every day is close by.`,
    },
    placesHeading: { title: 'From the pantry', accent: 'to the last drawer.' },
    places: [
      {
        name: 'Pantry',
        body: 'Food grouped so you can see what you have before you buy more.',
        spaces: ['Dry goods, cans and snacks by type', 'Older items moved to the front', 'Extra stock kept in one place'],
      },
      {
        name: 'Cabinets',
        body: 'Dishes and cookware stored near where you use them.',
        spaces: ['Pots and pans near the stove', 'Plates and glasses near the dishwasher', 'Rarely used pieces up high'],
      },
      {
        name: 'Drawers',
        body: 'Each drawer gets one job, including the one that collects everything.',
        spaces: ['Cutlery and cooking tools', 'Food containers matched to their lids', 'The junk drawer, sorted'],
      },
      {
        name: 'Counters & under the sink',
        body: 'Everyday things stay out. The rest gets a place of its own.',
        spaces: ['Coffee and breakfast items together', 'Small appliances you use least put away', 'Under-sink supplies grouped'],
      },
    ],
    steps: [
      { title: 'Show us the kitchen', body: 'Choose Home when you book, pick Kitchen, Pantry or both, and send photos with the doors and drawers open.' },
      QUOTE_STEP,
      { title: 'We set it up with you', body: 'Your organizer asks how you cook and shop, sorts everything with you, then gives each group a place.' },
    ],
    limits: {
      title: 'What isn’t included',
      body: 'We organize kitchens, and only organize them.',
      items: [
        'Housekeeping, such as washing dishes or scrubbing appliances',
        'Lifting or shifting heavy appliances',
        'Installing shelves, pull-outs or cabinet hardware',
        'Hauling away or delivering donated food and kitchenware',
      ],
    },
    faqHeading: { eyebrow: 'Questions', title: 'Before we', accent: 'open a cabinet.', aside: 'What people ask before they book a kitchen or pantry organizer.' },
    faqs: [
      { q: 'How much does kitchen or pantry organizing cost?', a: `Kitchen and pantry visits start at ${KITCHEN_STARTING_PRICE}. Your price depends on how many cabinets, drawers and shelves there are, and how full they are. Photos are enough for a free quote.` },
      { q: 'Can you organize only the pantry?', a: 'Yes. Pick Pantry on its own when you book. You can add the kitchen to the same visit, or leave it for another time.' },
      { q: 'Do I need matching jars and containers?', a: 'No. Food can stay in its own packaging and still be easy to find. If a few containers would help, we’ll tell you the price first and buy them only if you agree.' },
      { q: 'What do you do with expired food?', a: 'We check dates as we sort and set aside anything that has expired. You take a look before it goes in the trash.' },
      { q: 'Can you help with a small kitchen?', a: 'Yes. We start with what you use every day and give it the easiest spots. Things you rarely use can go up high or outside the kitchen.' },
    ],
    closing: { title: 'Your kitchen,', accent: 'in order.', body: `Visits start at ${KITCHEN_STARTING_PRICE}. Send a few photos to see your price.`, home: HOME_LINK },
  },

  'garage-basement-organizing': {
    ...SHARED,
    cta: quoteCta('Garage & basement'),
    name: 'Garage and basement organizing',
    route: homeServiceRoute('garage-basement-organizing'),
    meta: PAGE_META['garage-basement-organizing'],
    hero: {
      eyebrow: EYEBROW,
      title: 'Garage & basement organizing,',
      accent: 'box by box.',
      body: `Our organizing services cover garages, basements, attics and storage rooms in ${SERVICE_AREA}. We sort what has piled up with you, then group and label what you keep.`,
    },
    placesHeading: { title: 'The rooms where', accent: 'things pile up.' },
    places: [
      {
        name: 'Garages',
        body: 'Tools and gear grouped by use, so you know which shelf to go to.',
        spaces: ['Hand tools and hardware', 'Sports, bike and camping gear', 'Garden tools and supplies'],
      },
      {
        name: 'Basements',
        body: 'Storage kept together, so it stops spreading through the rest of the room.',
        spaces: ['Unopened and unlabeled boxes', 'Toys, games and hobby supplies', 'Household extras and bulk buys'],
      },
      {
        name: 'Attics',
        body: 'For attics that are safe to reach and stand in.',
        spaces: ['Holiday decorations by season', 'Luggage and travel gear', 'Baby items and outgrown clothes'],
      },
      {
        name: 'Storage & utility rooms',
        body: 'Shelves arranged so the things you need often are at the front.',
        spaces: ['Labeled bins you can read at a glance', 'Batteries, bulbs and home supplies', 'Keepsakes in one safe place'],
      },
    ],
    steps: [
      { title: 'Show us the space', body: 'Choose Home when you book and pick Garage. For a basement, attic or storage room, pick Somewhere else and tell us which. Then send a few photos.' },
      QUOTE_STEP,
      { title: 'We sort it with you', body: 'Your organizer opens boxes with you, groups what you keep and labels it, so you can find it next season.' },
    ],
    limits: {
      title: 'What isn’t included',
      body: 'Some garage and basement jobs need a different kind of help.',
      items: [
        'Junk hauling and donation delivery',
        'Paint, chemicals and other hazardous materials',
        'Moldy, infested or water-damaged items',
        'Lifting heavy furniture, or mounting shelves and racks',
      ],
    },
    faqHeading: { eyebrow: 'Questions', title: 'Before we', accent: 'lift the lid.', aside: 'What people ask before they book a garage or basement organizer.' },
    faqs: [
      { q: 'How much does garage or basement organizing cost?', a: 'We price each one from your photos, because a few shelves and a full two-car garage are very different jobs. The quote is free, and you see it before you pay anything.' },
      { q: 'Do you haul away junk?', a: 'No. We help you decide what to let go of and suggest local places to donate or recycle it. Taking it there, or arranging a pickup, is up to you.' },
      { q: 'Can you deal with old paint and chemicals?', a: 'No, we leave hazardous materials where they are. Your county can tell you where to take them safely.' },
      { q: 'Do you install garage shelving?', a: 'No. We use the shelves, hooks and bins you have. If you plan to add shelving, have it installed before your visit so we can fill it.' },
      { q: 'Do you organize attics and storage units?', a: 'Yes, if there is safe access and room to work. Pick Somewhere else when you book, tell us which space it is and send photos.' },
    ],
    closing: { title: 'Your garage,', accent: 'in order.', body: 'Basement and attic, too. Send a few photos and see your price first.', home: HOME_LINK },
  },

  'whole-home-organizing': {
    ...SHARED,
    cta: quoteCta('Whole home'),
    name: 'Whole home organizing and decluttering',
    route: homeServiceRoute('whole-home-organizing'),
    meta: PAGE_META['whole-home-organizing'],
    hero: {
      eyebrow: EYEBROW,
      title: 'Decluttering & whole home organizing,',
      accent: 'room by room.',
      body: `Our decluttering and organizing services cover entire homes in ${SERVICE_AREA}. One plan covers every room, spread over more than one visit, and nothing leaves the house without your OK.`,
    },
    placesHeading: { title: 'One plan for', accent: 'every room.' },
    places: [
      {
        name: 'Kitchen & pantry',
        body: 'Set up around how your household cooks, eats and shops.',
        spaces: ['Cabinets and drawers', 'Pantry shelves', 'Counters and under the sink'],
      },
      {
        name: 'Bedrooms & closets',
        body: 'Clothes edited with you, then arranged so mornings are simpler.',
        spaces: ['Closets and wardrobes', 'Dressers and nightstands', 'Kids’ rooms and toys'],
      },
      {
        name: 'Bathrooms & laundry',
        body: 'Small rooms that hold a lot, with the daily things in easy reach.',
        spaces: ['Vanities and cabinets', 'Towels and bedding', 'Laundry shelves and supplies'],
      },
      {
        name: 'Living areas & entryway',
        body: 'A place for the things that usually land on the nearest surface.',
        spaces: ['Shelves, media and games', 'Coats, shoes and bags', 'Keys and mail'],
      },
      {
        name: 'Home office',
        body: 'A desk you can sit down at, with paper and supplies sorted around it.',
        spaces: ['Desk drawers and supplies', 'Paper piles and folders', 'Cords and chargers'],
      },
      {
        name: 'Garage & storage',
        body: 'Boxes opened, sorted and labeled, so you know what is in each one.',
        spaces: ['Garage and basement', 'Attic and storage rooms', 'Holiday and seasonal items'],
      },
    ],
    steps: [
      { title: 'Show us your home', body: 'Choose Home when you book, select every type of room you want organized, and send one or two photos of each. If you have several of one type, such as bedrooms, tell us how many in the note.' },
      QUOTE_STEP,
      { title: 'We go room by room', body: 'Your organizer walks through the house with you, agrees where to start, then works through the rooms with you over more than one visit.' },
    ],
    limits: {
      title: 'What isn’t included',
      body: 'We declutter and organize. For these, you’ll need someone else.',
      items: [
        'Housekeeping, laundry and deep scrubbing',
        'Packing or transport for a house move',
        'Junk hauling and donation delivery',
        'Repairs, assembly and lifting heavy furniture',
      ],
    },
    faqHeading: { eyebrow: 'Questions', title: 'Before we', accent: 'begin.', aside: 'What people ask before they declutter and organize a whole home.' },
    faqs: [
      { q: 'How much does it cost to organize a whole house?', a: 'It depends on how many rooms you have, how full they are and how long the work will take. Send photos of each type of room and we’ll reply with a free quote: one price for the whole project, not a price per visit.' },
      { q: 'How many visits does a whole home take?', a: 'More than one. We’re a small team and we make the decisions with you, so we don’t rush a whole home into a single day. The number depends on your rooms and how full they are. Once we’ve seen your photos, we’ll give you an estimate, though the final number can change as we work.' },
      { q: 'Do I pay for each visit?', a: `No. Your quote covers every visit in the project. You pay a ${DEPOSIT} deposit to confirm, and we charge the remaining balance once, after the final visit.` },
      { q: 'What is the difference between decluttering and organizing?', a: 'Decluttering is deciding what stays. Organizing is giving what stays a clear place. We do both with you, in that order.' },
      { q: 'Do we have to do every room at once?', a: 'No. You can start with the rooms that bother you most and book the others later. The same organizer comes back each time.' },
      { q: 'My home is very cluttered. Is that a problem?', a: 'No, and please don’t tidy up for us. Photos of your rooms as they are help us give you an accurate quote. We can’t work with hazardous, moldy or infested items, so tell us if there are any.' },
      { q: 'Can you organize my home office and paperwork?', a: 'Yes. We sort desks, supplies, cords and folders with you. Please put private documents away first. We don’t read or shred them.' },
    ],
    closing: { title: 'Your whole home,', accent: 'in order.', body: 'Send a few photos and see your price first.', home: HOME_LINK },
  },
};
