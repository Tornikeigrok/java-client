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
        expect(classesOf(headerBarClass(false))).toContain('bg-transparent');
        expect(classesOf(headerBarClass(false))).not.toContain('backdrop-blur-xl');

        expect(classesOf(headerBarClass(true))).toContain('backdrop-blur-xl');
        expect(classesOf(headerBarClass(true))).not.toContain('bg-transparent');
    });

    it('never slides out of view, scrolled or not', () => {
        for (const scrolled of [false, true]) {
            expect(classesOf(headerBarClass(scrolled)).some((c) => c.includes('translate-y'))).toBe(false);
        }
    });

    it('always draws the hairline under the bar, scrolled or not', () => {
        for (const scrolled of [false, true]) {
            const classes = classesOf(headerBarClass(scrolled));
            expect(classes).toContain('after:h-px');
            expect(classes.some((c) => c.startsWith('after:opacity-0'))).toBe(false);
        }
    });

    // Sticky would let the bar move with the page when it bounces past its top or bottom.
    it('stays fixed above page content, scrolled or not', () => {
        for (const scrolled of [false, true]) {
            const classes = classesOf(headerBarClass(scrolled));
            expect(classes).toEqual(expect.arrayContaining(['fixed', 'top-0', 'z-50']));
            expect(classes).not.toContain('sticky');
        }
    });
});

describe('dashboard nav constants', () => {
    it('has unique routes, all under /dashboard or the contact page', () => {
        const routes = dashboardNavLinks.map((link) => link.to);
        expect(new Set(routes).size).toBe(routes.length);
        routes.forEach((route) => expect(route).toMatch(/^\/(dashboard(\/|$)|contact$)/));
    });

    it('puts only Settings in the desktop account menu', () => {
        expect(accountMenuLinks.map((link) => link.label)).toEqual(['Settings']);
    });
});
