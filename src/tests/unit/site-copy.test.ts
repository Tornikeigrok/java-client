import * as auth from '@/components/auth/constants/auth-constants';
import * as dashboardHeader from '@/components/dashboard/constants/dashboard-header-constants';
import * as body from '@/components/landing/constants/landing-body-constants';
import * as footer from '@/components/landing/constants/landing-footer-constants';
import * as header from '@/components/landing/constants/landing-header-constants';
import * as hero from '@/components/landing/constants/landing-hero-constants';
import * as settings from '@/components/settings/constants/settings-constants';

// Tidyhaus is home organizing only. Guards against cleaning / moving copy creeping back into any user-facing text.
describe('site copy', () => {
    const modules = { auth, dashboardHeader, body, footer, header, hero, settings };

    it.each(Object.entries(modules))('%s copy is organizing only', (_, mod) => {
        const text = JSON.stringify(mod);
        expect(text).not.toMatch(/\bclean(s|ed|ing|er)?\b/i);
        expect(text).not.toMatch(/\bmove[- ]?(in|out)\b/i);
        expect(text).not.toMatch(/\bcrews?\b/i);
    });
});

describe('pricing data', () => {
    const dollars = (price: string) => Number(price.replace(/[^\d.]/g, ''));
    const discount = Number(body.RECURRING_DISCOUNT_LABEL.match(/\d+/)![0]) / 100;

    // The toggle promises "Save N%": every recurring price must actually be that much off its one-time price.
    it.each(body.PRICING_PLANS.filter((p) => p.recurring).map((p) => [p.name, p.oneTime, p.recurring!]))(
        '%s recurring price (%s → %s) matches the advertised discount',
        (_, oneTime, recurring) => {
            expect(Math.abs(dollars(recurring) - dollars(oneTime) * (1 - discount))).toBeLessThan(1);
        },
    );

    it('features exactly one plan', () => {
        expect(body.PRICING_PLANS.filter((p) => p.featured)).toHaveLength(1);
    });

    it('keeps the hero service list in step with the services section', () => {
        expect(hero.HERO_SERVICES.map((s) => s.name)).toEqual(body.SERVICES.map((s) => s.name));
    });
});
