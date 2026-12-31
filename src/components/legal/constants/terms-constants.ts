import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LATE_CANCELLATION_FEE } from '@/constants/cancellation';
import { DEPOSIT } from '@/constants/deposit';
import { PAGE_META } from '@/constants/page-meta';
import { LEGAL_EMAIL, type LegalDocument } from './legal-constants';

export const TERMS: LegalDocument = {
  path: '/terms',
  meta: PAGE_META.terms,
  title: 'Terms of',
  accent: 'service.',
  intro: `These terms are the agreement between you and ${BRAND_NAME} (“we”, “us”) when you use our website or book a home or workplace organizing visit.`,
  summary: [
    'We organize homes and workplaces. We don’t clean them, and we don’t move them.',
    'Your price depends on your rooms, how disorganized they are and how long the work will take.',
    `You see your price in a quote first. Nothing is confirmed until you accept it and pay a ${DEPOSIT} deposit.`,
    'After your visit, or the final visit if your quote covers more than one, we charge the remaining balance to the card you used for your deposit.',
    'Nothing leaves your home or workplace without your OK.',
  ],
  sections: [
    {
      id: 'agreement',
      title: 'Agreeing to these terms',
      body: [
        'By creating an account, requesting a visit or accepting a quote, you agree to these terms. If you don’t agree with them, please don’t use the service.',
        'You must be at least 18, and either live in the home we’re organizing or have permission from the person who does.',
        'If you book for a workplace, you confirm that the business has authorized you to book the visit, accept quotes and give us access. “You” then also means that business.',
      ],
    },
    {
      id: 'service',
      title: 'What we do',
      body: [
        `${BRAND_NAME} provides organizing for homes and workplaces, and only organizing. During a visit we may:`,
        [
          'Sort and edit your belongings with you',
          'Group, arrange, fold and label what you keep',
          'Set up layouts and storage for closets, kitchens, pantries, offices, supply rooms and other spaces',
          'Suggest places to donate, recycle or resell the things you don’t keep',
        ],
      ],
    },
    {
      id: 'not-included',
      title: 'What we don’t do',
      body: [
        'These are not part of our service, and an organizer can’t add them during a visit:',
        [
          'Cleaning of any kind, including housekeeping, deep cleaning and laundry',
          'Moving, packing for a move, move-in or move-out services',
          'Junk hauling, donation drop-off, or handling hazardous, moldy or infested items',
          'Repairs, assembly, electrical work, or mounting things to walls',
          'Lifting heavy furniture or appliances',
          'Appraising or selling your belongings',
          'Work in treatment areas, or handling patient records, medication or medical waste',
          'Reading, sorting or destroying confidential files. We can organize the shelves and closed boxes that hold them',
        ],
      ],
    },
    {
      id: 'pricing',
      title: 'How pricing works',
      body: [
        'Every space is different, so our prices are ranges, not one fixed rate. Your price depends on:',
        ['Which rooms you want organized, and how many', 'How disorganized each room is', 'How much time we expect the work to take'],
        'Prices on our website are starting prices. They help you plan, but they are not an offer. Your actual price is the one in your quote.',
      ],
    },
    {
      id: 'quotes',
      title: 'Requests and quotes',
      body: [
        'To request a visit, you choose a time and your rooms, and send us photos. We review them and aim to send your quote within 48 hours.',
        'Your visit is confirmed only when you accept the quote and pay the deposit. Each quote shows the date to accept it by. After that date it expires, and the time may go to someone else.',
        'Larger projects, such as a whole home, take more than one visit. The quote is then one price for the whole project, not a price per visit. Any number of visits we give you is an estimate and may change.',
        'We base the quote on your photos and notes, so please show each room as it is. If a room is very different when we arrive, or you ask for more work, we’ll explain any change in price or time first. We won’t do extra work or charge more unless you agree.',
      ],
    },
    {
      id: 'payment',
      title: 'Payment',
      body: [
        `To accept a quote, you pay a deposit of ${DEPOSIT} of its total by card. The deposit counts toward your total; it isn’t an extra charge. Card payments are handled by Stripe, our payment provider.`,
        'You agree to pay the total in the quote you accepted, plus any extra work or items you approved.',
        'When your visit is complete, or the final visit if your quote covers more than one, we’ll charge the remaining balance to the card you used for your deposit. By paying the deposit, you allow us to save that card with Stripe and make this charge. If the payment doesn’t go through, we’ll contact you to arrange another way to pay.',
        'Containers and other products are not included unless your quote says so. If something new would help, we’ll tell you the price first and buy it only with your OK.',
      ],
    },
    {
      id: 'changes',
      title: 'Rescheduling and cancellations',
      body: [
        `You can reschedule or cancel for free up to 24 hours before your visit. If you cancel in that time, we’ll refund your deposit in full. If you cancel later than that, or we can’t get in at the agreed time, we’ll charge a ${LATE_CANCELLATION_FEE} late cancellation fee.`,
        'If your quote covers more than one visit and you end the project after the first one, you pay for the work already done. Your deposit counts toward that amount, and we’ll refund any part of it left over.',
        'If we need to move or cancel your visit, we’ll tell you as soon as we can and offer another time. If no other time works, we’ll refund your deposit and anything else you’ve paid for that visit.',
      ],
    },
    {
      id: 'your-home',
      title: 'During your visit',
      body: [
        'We ask you to:',
        [
          'Give us safe access to the property and the rooms we’re organizing',
          'Be there for the first visit, or have someone there who can make the decisions',
          'Put away cash, jewelry, medication, firearms and private or confidential documents before we arrive',
          'Tell us about anything fragile, valuable or unsafe, and about any pets',
        ],
        'An organizer may stop or leave a visit if the property is unsafe, or if they are threatened or harassed.',
      ],
    },
    {
      id: 'belongings',
      title: 'Your belongings and donations',
      body: [
        'You decide what stays and what goes. We won’t donate, recycle or throw anything away without your OK.',
        'We can suggest places to donate, recycle or resell what you don’t keep, but taking items there, or arranging a pickup, is up to you.',
      ],
    },
    {
      id: 'damage',
      title: 'If something is damaged',
      body: [
        `We take care with your property. If you think we damaged something, email ${LEGAL_EMAIL} as soon as you can after the visit, with photos if possible, and we’ll look into it with you.`,
        'We aren’t responsible for damage caused by existing wear or faults, such as a loose shelf or an unstable cabinet, or by hazards you knew about and didn’t mention.',
      ],
    },
    {
      id: 'points',
      title: 'Points and offers',
      body: [
        'You may earn points for completed visits and use them toward a free visit, as shown in your account. Points have no cash value and can’t be sold or transferred.',
        'We may change or end points and other offers. We’ll give you reasonable notice before a change affects points you’ve already earned.',
      ],
    },
    {
      id: 'account',
      title: 'Your account',
      body: [
        'Keep your details correct and your password private. Tell us right away if you think someone else has used your account.',
        'Only upload photos you have the right to share. Workplace photos must not show patient information or confidential documents. You keep ownership of them, and you allow us to use them to prepare your quote and carry out your visit.',
        'We may suspend an account that is used for fraud, abuse or to break these terms.',
      ],
    },
    {
      id: 'liability',
      title: 'Our responsibility to you',
      body: [
        'We’ll provide our service with reasonable care and skill. We can’t promise a particular result, or that a room will stay organized after we leave.',
        'As far as the law allows, we aren’t responsible for indirect losses.',
        'Nothing in these terms limits any right or responsibility that the law doesn’t allow us to limit.',
      ],
    },
    {
      id: 'law',
      title: 'Disputes',
      body: [
        `If something goes wrong, please email ${LEGAL_EMAIL} first. Most problems can be solved that way.`,
      ],
    },
    {
      id: 'updates',
      title: 'Changes to these terms',
      body: [
        'We may update these terms. The date at the top shows the latest version, and we’ll let you know about important changes. The terms in place when you accept a quote are the ones that apply to that visit.',
      ],
    },
  ],
};
