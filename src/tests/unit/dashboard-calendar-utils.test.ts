import {
    daysBetween,
    formatTime,
    fromDateKey,
    minutesOf,
    monthOf,
    monthStart,
    toDateKey,
    upcoming,
    weeksOf,
} from '@/components/dashboard/utils/dashboard-calendar-utils';
import { DAY_PARTS, WEEKDAYS } from '@/components/dashboard/constants/dashboard-calendar-constants';

describe('date keys', () => {
    it('pads months and days', () => {
        expect(toDateKey(new Date(2027, 0, 5))).toBe('2027-01-05');
    });

    // new Date('2026-12-24') is midnight UTC: still the 23rd in the US. The calendar must not shift by a day.
    it('reads a key as local midnight, not UTC', () => {
        const date = fromDateKey('2026-12-24');
        expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 11, 24, 0]);
    });

    it.each([[0, 1], [23, 59]])('gives the local day at %i:%i', (hour, minute) => {
        expect(toDateKey(new Date(2026, 11, 23, hour, minute))).toBe('2026-12-23');
    });
});

describe('daysBetween', () => {
    it.each([
        ['2026-12-23', '2026-12-23', 0],
        ['2026-12-23', '2026-12-24', 1],
        ['2026-12-31', '2027-01-01', 1],
        ['2026-03-01', '2026-04-01', 31],
        ['2026-10-15', '2026-11-15', 31],
    ])('from %s to %s is %i, clock changes included', (from, to, days) => {
        expect(daysBetween(from, to)).toBe(days);
    });
});

describe('months', () => {
    it('counts straight on from December to January', () => {
        expect(monthOf('2027-01-08')).toBe(monthOf('2026-12-31') + 1);
    });

    it.each(['2026-01-31', '2026-12-01', '2028-02-29'])('finds the first day of the month of %s', (key) => {
        expect(toDateKey(monthStart(monthOf(key)))).toBe(`${key.slice(0, 7)}-01`);
    });
});

describe('weeksOf', () => {
    // Three years cover a leap February, every starting weekday and all clock changes.
    const months = Array.from({ length: 36 }, (_, i) => monthOf('2026-01-01') + i);

    it('lists every day of the month once, in order', () => {
        for (const month of months) {
            const first = monthStart(month);
            const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
            const keys = weeksOf(month).flat().filter((key) => key !== null);

            expect(keys).toEqual(Array.from({ length }, (_, i) => `${toDateKey(first).slice(0, 8)}${String(i + 1).padStart(2, '0')}`));
        }
    });

    it('puts every day under its own weekday, Sunday first', () => {
        for (const month of months) {
            for (const week of weeksOf(month)) {
                expect(week).toHaveLength(7);
                week.forEach((key, weekday) => key && expect(fromDateKey(key).getDay()).toBe(weekday));
            }
        }
    });

    it.each([
        ['2026-02-01', 4],   // 28 days starting on a Sunday
        ['2026-12-01', 5],
        ['2027-01-01', 6],
    ])('needs no empty weeks: %s has %i', (key, weeks) => {
        expect(weeksOf(monthOf(key))).toHaveLength(weeks);
    });
});

describe('times', () => {
    it.each([
        ['00:15', '12:15 am'],
        ['09:05', '9:05 am'],
        ['11:59', '11:59 am'],
        ['12:00', '12:00 pm'],
        ['17:30', '5:30 pm'],
    ])('shows %s as %s', (time, shown) => {
        expect(formatTime(time)).toBe(shown);
    });

    it('counts minutes since midnight', () => {
        expect(minutesOf('00:00')).toBe(0);
        expect(minutesOf('17:30')).toBe(1050);
    });
});

describe('upcoming', () => {
    const now = new Date(2026, 11, 23, 14, 0);
    const day = (date: string, ...times: string[]) => ({ date, slots: times.map((time, id) => ({ id, time })) });

    it('drops the times of today that have already started, including the one starting now', () => {
        const [today] = upcoming([day('2026-12-23', '08:00', '14:00', '14:01', '17:30')], now);
        expect(today.slots.map((slot) => slot.time)).toEqual(['14:01', '17:30']);
    });

    it('drops today altogether once its last time has passed', () => {
        expect(upcoming([day('2026-12-23', '08:00'), day('2026-12-24', '08:00')], now).map((d) => d.date)).toEqual(['2026-12-24']);
    });

    it('drops past days, and days without any times', () => {
        expect(upcoming([day('2026-12-22', '16:00'), day('2026-12-24')], now)).toEqual([]);
    });

    it('leaves later days whole, however early their times', () => {
        const tomorrow = day('2026-12-24', '08:00', '09:00');
        expect(upcoming([tomorrow], now)).toEqual([tomorrow]);
    });

    it('does not change the data it is given', () => {
        const days = [day('2026-12-23', '08:00', '17:30')];
        upcoming(days, now);
        expect(days[0].slots).toHaveLength(2);
    });
});

describe('calendar constants', () => {
    it('has seven weekdays, Sunday first', () => {
        expect(WEEKDAYS).toHaveLength(7);
        WEEKDAYS.forEach((name, i) => expect(new Date(2026, 1, 1 + i).toLocaleDateString('en-US', { weekday: 'long' })).toBe(name));
    });

    // A gap would hide open times without any error.
    it('covers the whole day with its parts, in order', () => {
        const ends = DAY_PARTS.map((part) => part.until);
        expect(ends).toEqual([...ends].sort((a, b) => a - b));
        expect(ends.at(-1)).toBe(24);
    });
});
