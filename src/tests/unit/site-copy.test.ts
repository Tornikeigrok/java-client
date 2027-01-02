import * as quoteReview from '@/admin/constants/quote-review-constants';
import * as auth from '@/components/auth/constants/auth-constants';
import * as contact from '@/components/contact/constants/contact-constants';
import * as dashboardAddress from '@/components/dashboard/constants/dashboard-address-constants';
import * as dashboardAllBookings from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import * as dashboardCalendar from '@/components/dashboard/constants/dashboard-calendar-constants';
import * as dashboardFeedback from '@/components/settings/constants/feedback-constants';
import * as dashboardHeader from '@/components/dashboard/constants/dashboard-header-constants';
import * as dashboardPhotos from '@/components/dashboard/constants/dashboard-photos-constants';
import * as dashboardRoomSelection from '@/components/dashboard/constants/dashboard-room-selection-constants';
import * as dashboardVisitCard from '@/components/dashboard/constants/dashboard-visit-card-constants';
import * as dashboardWelcome from '@/components/dashboard/constants/dashboard-welcome-constants';
import * as body from '@/components/landing/constants/landing-body-constants';
import * as day from '@/components/landing/constants/landing-day-constants';
import * as footer from '@/components/landing/constants/landing-footer-constants';
import * as header from '@/components/landing/constants/landing-header-constants';
import * as hero from '@/components/landing/constants/landing-hero-constants';
import * as workplaces from '@/components/landing/constants/landing-workplaces-constants';
import * as pricing from '@/components/landing/constants/landing-pricing-constants';
import * as quotes from '@/components/quotes/constants/quotes-constants';
import * as homeServices from '@/components/services/constants/home-services-constants';
import * as workplace from '@/components/workplace/constants/workplace-constants';
import { PRIVACY } from '@/components/legal/constants/privacy-constants';
import { TERMS } from '@/components/legal/constants/terms-constants';
import * as address from '@/components/settings/constants/address-constants';
import * as settings from '@/components/settings/constants/settings-constants';
import * as visits from '@/components/visits/constants/visits-constants';
import { DEPOSIT } from '@/constants/deposit';
import * as notFound from '@/constants/not-found';

// Dwellody is home organizing only. Guards against cleaning / moving copy creeping back into any user-facing text.
describe('site copy', () => {
    const modules = { address, auth, contact, dashboardAddress, dashboardAllBookings, dashboardCalendar, dashboardFeedback, dashboardHeader, dashboardPhotos, dashboardRoomSelection, dashboardVisitCard, dashboardWelcome, body, day, footer, header, hero, homeServices, notFound, quoteReview, quotes, settings, visits, workplace, workplaces };

    it.each(Object.entries(modules))('%s copy is organizing only', (_, mod) => {
        const text = JSON.stringify(mod);
        expect(text).not.toMatch(/\bclean(s|ed|ing|er)?\b/i);
        expect(text).not.toMatch(/\bmove[- ]?(in|out)\b/i);
        expect(text).not.toMatch(/\bcrews?\b/i);
    });
});

describe('donation copy', () => {
    const terms = (id: string) => JSON.stringify(TERMS.sections.find((section) => section.id === id));
    const places = {
        'the landing page': JSON.stringify(body),
        'the pricing': JSON.stringify(pricing),
        'what we do in the terms': terms('service'),
        'belongings in the terms': terms('belongings'),
    };

    it.each(Object.entries(places))('%s never offers to bag or deliver donations', (_, text) => {
        expect(text).toMatch(/donat/i);
        expect(text).not.toMatch(/\bwe bag\b|\bbagged\b|taken away|donation drop-?off|drop(ped)? (them )?off/i);
    });

    it('says plainly that items are not dropped off, in the FAQ and the terms', () => {
        expect(body.FAQS.find(({ q }) => /don’t keep/i.test(q))!.a).toContain('We don’t haul or drop items off.');
        expect(terms('not-included')).toMatch(/donation drop-off/i);
    });
});

describe('deposit copy', () => {
    const places = {
        'the hero': hero.HERO_PERKS,
        'the workplace page steps': workplace.WORKPLACE_STEPS,
        ...Object.fromEntries(Object.entries(homeServices.HOME_SERVICES).map(([slug, { steps }]) => [`the ${slug} steps`, steps])),
        'the pricing notes': body.PRICING_EXTRAS,
        'the first step': body.STEPS[0],
        'the FAQ': body.FAQS,
        'the visits overview': dashboardAllBookings.BOOKINGS_NOTES,
        'a visit with a quote': visits.VISIT_STEPS.QUOTED,
        'the quote page': quotes.QUOTE_HEADING.SENT,
        'the quote price': quotes.QUOTE_COPY,
        'the accept window': quotes.ACCEPT_COPY,
        'the owner form': quoteReview.QUOTE_FORM_COPY,
        'the terms in short': TERMS.summary,
        'the payment terms': TERMS.sections.find(({ id }) => id === 'payment'),
    };

    it('is a fifth of the total, as the server charges', () => {
        expect(DEPOSIT).toBe('20%');
    });

    it.each(Object.entries(places))('%s says how much it is', (_, copy) => {
        const text = JSON.stringify(copy);
        expect(text).toMatch(/deposit/i);
        expect(text).toContain(DEPOSIT);
    });

    it('is refunded when a visit is cancelled in time, in the terms and in the FAQ', () => {
        const changes = JSON.stringify(TERMS.sections.find(({ id }) => id === 'changes'));
        const cancellations = body.FAQS.find(({ q }) => /cancellations/i.test(q))!.a;

        expect(changes).toMatch(/refund your deposit in full/);
        expect(cancellations).toMatch(/refund your deposit/);
    });

    it.each([
        ['the whole home page', homeServices.HOME_SERVICES['whole-home-organizing'].faqs],
        ['the FAQ', body.FAQS],
        ['the terms in short', TERMS.summary],
        ['the payment terms', TERMS.sections.find(({ id }) => id === 'payment')],
    ])('says the balance is charged after the final visit in %s', (_, copy) => {
        expect(JSON.stringify(copy)).toMatch(/balance[^"]*final visit|final visit[^"]*balance/);
    });

    it('prices a project with several visits once, and calls the number of visits an estimate', () => {
        const wholeHome = JSON.stringify(homeServices.HOME_SERVICES['whole-home-organizing'].faqs);
        const quoteTerms = JSON.stringify(TERMS.sections.find(({ id }) => id === 'quotes'));

        for (const text of [wholeHome, quoteTerms]) {
            expect(text).toMatch(/one price for the whole project, not a price per visit/);
            expect(text).toMatch(/estimate/);
        }
    });

    it('says what is owed when a project with several visits ends early', () => {
        const changes = JSON.stringify(TERMS.sections.find(({ id }) => id === 'changes'));

        expect(changes).toMatch(/more than one visit and you end the project after the first one, you pay for the work already done/);
        expect(changes).toMatch(/deposit counts toward that amount/);
    });

    it('never promises a confirmed visit for accepting alone', () => {
        const text = JSON.stringify([hero, body, dashboardAllBookings, visits, quotes, TERMS]);

        expect(text).not.toMatch(/accept the quote to confirm|once you accept the quote, your visit is confirmed/i);
        expect(JSON.stringify(TERMS)).toMatch(/confirmed only when you accept the quote and pay the deposit/);
    });

    it('says in the privacy policy what the contact form collects', () => {
        const collect = JSON.stringify(PRIVACY.sections.find(({ id }) => id === 'collect'));

        expect(collect).toMatch(/without an account[^"]*name[^"]*email[^"]*ZIP[^"]*phone/);
    });

    it('says in the privacy policy who handles the card', () => {
        const collect = JSON.stringify(PRIVACY.sections.find(({ id }) => id === 'collect'));

        expect(collect).toMatch(/Stripe/);
        expect(collect).toMatch(/never see or store your full card number/);
    });
});

describe.each([
    ['terms', TERMS],
    ['privacy policy', PRIVACY],
])('%s: regressions', (_, legal) => {
    const text = JSON.stringify(legal);

    it('has no blanks left to fill in', () => {
        expect(text).not.toMatch(/\[[a-z0-9][^\]"]*\]/i);
    });

    it('gives out the support inbox and no other', () => {
        expect(new Set(text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g))).toEqual(new Set(['dwellody.support@gmail.com']));
    });
});

describe('workplace copy', () => {
    const terms = (id: string) => JSON.stringify(TERMS.sections.find((section) => section.id === id));

    it('keeps homes first and mentions workplaces, in the hero and the footer', () => {
        for (const text of [hero.HERO_SUBTEXT.lead, footer.FOOTER_TAGLINE]) expect(text).toMatch(/home.*workplace/i);
    });

    it.each([
        ['the landing section', workplaces.WORKPLACES_NOTE],
        ['the FAQ', JSON.stringify(body.FAQS)],
        ['the workplace page places', JSON.stringify(workplace.WORKPLACE_PLACES)],
        ['the workplace page FAQ', JSON.stringify(workplace.WORKPLACE_FAQS)],
        ['the booking page', dashboardRoomSelection.WORKPLACE_COPY.clinical],
    ])('limits healthcare to non-clinical spaces in %s', (_, text) => {
        expect(text).toMatch(/non-clinical/i);
    });

    it('covers workplaces in the terms: who may book, and what is left out', () => {
        expect(TERMS.summary[0]).toMatch(/homes and workplaces/);
        expect(terms('agreement')).toMatch(/business has authorized you/);
        expect(terms('not-included')).toMatch(/patient records/);
        expect(terms('not-included')).toMatch(/confidential files/);
    });

    it('covers workplaces in the privacy policy: what is collected, and what to keep out of photos', () => {
        expect(JSON.stringify(PRIVACY.sections.find(({ id }) => id === 'collect'))).toMatch(/business name and the address of the visit/);
        expect(JSON.stringify(PRIVACY.sections.find(({ id }) => id === 'photos'))).toMatch(/patient information/);
    });

    it('asks for an address, not a home address, before booking', () => {
        expect(JSON.stringify([dashboardAddress, dashboardPhotos, address])).not.toMatch(/home address/i);
    });
});
