import * as quoteReview from '@/admin/constants/quote-review-constants';
import * as auth from '@/components/auth/constants/auth-constants';
import * as dashboardAddress from '@/components/dashboard/constants/dashboard-address-constants';
import * as dashboardAllBookings from '@/components/dashboard/constants/dashboard-all-bookings-constants';
import * as dashboardCalendar from '@/components/dashboard/constants/dashboard-calendar-constants';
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
import * as quotes from '@/components/quotes/constants/quotes-constants';
import * as address from '@/components/settings/constants/address-constants';
import * as settings from '@/components/settings/constants/settings-constants';
import * as visits from '@/components/visits/constants/visits-constants';

// Tidyhaus is home organizing only. Guards against cleaning / moving copy creeping back into any user-facing text.
describe('site copy', () => {
    const modules = { address, auth, dashboardAddress, dashboardAllBookings, dashboardCalendar, dashboardHeader, dashboardPhotos, dashboardRoomSelection, dashboardVisitCard, dashboardWelcome, body, day, footer, header, hero, quoteReview, quotes, settings, visits };

    it.each(Object.entries(modules))('%s copy is organizing only', (_, mod) => {
        const text = JSON.stringify(mod);
        expect(text).not.toMatch(/\bclean(s|ed|ing|er)?\b/i);
        expect(text).not.toMatch(/\bmove[- ]?(in|out)\b/i);
        expect(text).not.toMatch(/\bcrews?\b/i);
    });
});

describe('services data', () => {
    it('keeps the hero service list in step with the services section', () => {
        expect(hero.HERO_SERVICES.map((s) => s.name)).toEqual(body.SERVICES.map((s) => s.name));
    });

    it('quotes the same service prices in the hero and the services section', () => {
        expect(hero.HERO_SERVICES.map((s) => s.price)).toEqual(body.SERVICES.map((s) => s.price));
    });
});
