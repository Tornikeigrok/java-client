import { BRAND_NAME } from '@/components/landing/constants/landing-header-constants';
import { LEGAL_EMAIL, type LegalDocument } from './legal-constants';

export const PRIVACY: LegalDocument = {
  meta: {
    title: `Privacy Policy | ${BRAND_NAME}`,
    description: `What ${BRAND_NAME} collects when you book a home or workplace organizing visit, how we use your details and room photos, and the choices you have.`,
  },
  title: 'Privacy',
  accent: 'policy.',
  intro: `You let us into your home or workplace, so we’re careful with what we learn about it. This policy explains what ${BRAND_NAME} (“we”, “us”) collects, why, and the choices you have.`,
  summary: [
    'We collect what we need to quote, plan and carry out your visit.',
    'Your room photos are for your quote and your visit, not for our marketing.',
    'We don’t sell your personal information.',
    'You can ask to see, correct or delete your information.',
  ],
  sections: [
    {
      id: 'collect',
      title: 'What we collect',
      body: [
        'Information you give us:',
        [
          'Account details: your name, email address and password',
          'Your address, so your organizer knows where to go',
          'For workplace visits, the business name and the address of the visit',
          'Booking details: rooms, dates, times and any notes you leave',
          'Photos of the rooms you want organized',
          'Your answers to quotes, and messages you send us',
        ],
        'If you continue with Google, Google shares your name and email address with us. We use them to create your account and sign you in. We never see your Google password.',
        'When you pay a deposit, Stripe, our payment provider, collects your card details. We share your email address and the amount with Stripe, and we keep a record of the payment, but we never see or store your full card number. Stripe saves your card so we can charge the remaining balance to it after your visit.',
        'We also keep a record of your visits, quotes and points. When you use our website, our systems may receive basic technical information, such as your IP address and browser type.',
      ],
    },
    {
      id: 'use',
      title: 'How we use it',
      body: [
        'We use your information to:',
        [
          'Work out your price from your rooms, how disorganized they are and the time they’ll take',
          'Plan, confirm and carry out your visits',
          'Run your account and points',
          'Send you codes, quotes and updates about your visits',
          'Answer your questions and solve problems',
          'Prevent fraud and keep the service secure',
          'Meet our legal, tax and accounting duties',
        ],
      ],
    },
    {
      id: 'photos',
      title: 'Photos of your space',
      body: [
        'We use your room photos to prepare your quote and plan your visit. Only the people who need them for that work, and the providers that store them for us, have access.',
        'We won’t use your photos in advertising, on social media or on our website unless you give us separate permission.',
        'Before you take a photo, please move anything private out of view, such as documents, medication or pictures of other people. At a workplace, please keep staff, customers, screens, patient information and confidential papers out of the photo.',
      ],
    },
    {
      id: 'share',
      title: 'Who we share it with',
      body: [
        'We don’t sell your personal information, and we don’t share it for targeted advertising. We share it only with:',
        [
          'The organizer and team members working on your visit',
          'Companies that help us run the service, such as hosting, photo storage, email, payment and analytics providers',
          'Authorities or advisers, when the law requires it or to protect someone’s safety or rights',
          'A new owner, if our business is sold or merged, under the promises in this policy',
        ],
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and browser storage',
      body: [
        'We use a cookie to keep you signed in. We also store small details in your browser to make features work, such as how long to wait after too many code attempts.',
        'We use Google Analytics to understand how people use our website. It sets cookies and sends Google information such as the pages you visit, your approximate location, and your browser and device type. You can block or delete these cookies in your browser settings, and the site will still work.',
        'We don’t use advertising cookies.',
      ],
    },
    {
      id: 'keep',
      title: 'How long we keep it',
      body: [
        'We keep your account details while your account is open. We keep room photos for as long as we need them for your quote, your visit and any questions afterward.',
        'We keep booking and payment records for as long as tax and accounting law requires.',
      ],
    },
    {
      id: 'security',
      title: 'How we protect it',
      body: [
        'We use reasonable technical and organizational measures to protect your information, and we limit who can see it. No system is completely secure, so please use a strong password that you don’t use anywhere else.',
        'If a breach affects your information, we’ll notify you as the law requires.',
      ],
    },
    {
      id: 'choices',
      title: 'Your choices and rights',
      body: [
        'Depending on where you live, you may have the right to:',
        [
          'See the information we hold about you, and get a copy',
          'Correct anything that’s wrong',
          'Ask us to delete your information or close your account',
          'Object to or limit some uses',
        ],
        `To make a request, email ${LEGAL_EMAIL}. We may need to confirm it’s you, and we’ll reply within the time the law sets. We won’t treat you differently for asking. Some records, such as invoices, may have to be kept by law.`,
      ],
    },
    {
      id: 'children',
      title: 'Children',
      body: ['Our service is for adults. We don’t knowingly collect information from children under 13. If you think a child has given us information, tell us and we’ll delete it.'],
    },
    {
      id: 'updates',
      title: 'Changes to this policy',
      body: ['We may update this policy. The date at the top shows the latest version, and we’ll let you know about important changes.'],
    },
    {
      id: 'contact',
      title: 'Who we are',
      body: [`${BRAND_NAME} is responsible for your information. For any privacy question, email ${LEGAL_EMAIL}.`],
    },
  ],
};
