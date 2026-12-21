import { getGreeting, headerBarClass } from '@/components/dashboard/utils/dashboard-header-shared-components';
import { accountMenuLinks, dashboardNavLinks } from '@/components/dashboard/constants/dashboard-header-constants';

const classesOf = (className: string) => className.split(/\s+/);

describe('getGreeting', () => {
    it.each([
        [0, 'Good evening'],
        [4, 'Good evening'],
        [5, 'Good morning'],
        [11, 'Good morning'],
        [12, 'Good afternoon'],
        [17, 'Good afternoon'],
        [18, 'Good evening'],
        [23, 'Good evening'],
    ])('at %i:00 says %j', (hour, greeting) => {
        expect(getGreeting(hour)).toBe(greeting);
    });

    it('uses the current local hour by default', () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 0, 1, 9, 30));

        expect(getGreeting()).toBe('Good morning');

        vi.useRealTimers();
    });
});

describe('headerBarClass', () => {
    it('is clear at the top and frosted once scrolled', () => {
        expect(classesOf(headerBarClass(false, false))).toContain('bg-transparent');
        expect(classesOf(headerBarClass(false, false))).not.toContain('backdrop-blur-xl');

        expect(classesOf(headerBarClass(true, false))).toContain('backdrop-blur-xl');
        expect(classesOf(headerBarClass(true, false))).not.toContain('bg-transparent');
    });

    it('slides out of view only when hidden', () => {
        expect(classesOf(headerBarClass(true, true))).toContain('-translate-y-full');
        expect(classesOf(headerBarClass(true, false))).toContain('translate-y-0');
        expect(classesOf(headerBarClass(true, false))).not.toContain('-translate-y-full');
    });

    it('always draws the hairline under the bar, scrolled or not', () => {
        for (const scrolled of [false, true]) {
            const classes = classesOf(headerBarClass(scrolled, false));
            expect(classes).toContain('after:h-px');
            expect(classes.some((c) => c.startsWith('after:opacity-0'))).toBe(false);
        }
    });

    it('stays sticky above page content', () => {
        expect(classesOf(headerBarClass(false, false))).toEqual(expect.arrayContaining(['sticky', 'top-0', 'z-50']));
    });
});

describe('dashboard nav constants', () => {
    it('has unique routes, all under /dashboard', () => {
        const routes = dashboardNavLinks.map((link) => link.to);
        expect(new Set(routes).size).toBe(routes.length);
        routes.forEach((route) => expect(route).toMatch(/^\/dashboard(\/|$)/));
    });

    it('puts only Billing and Settings in the desktop account menu', () => {
        expect(accountMenuLinks.map((link) => link.label)).toEqual(['Billing', 'Settings']);
    });
});
