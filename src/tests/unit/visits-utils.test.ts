import type { Booking, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { photoCount, roomNames, splitVisits, weekOf } from '@/components/visits/utils/visits-utils';

const TODAY = '2026-12-23';

const booking = (id: number, date: string, status: BookingStatus, time = '09:00:00'): Booking => ({ id, date, time, status, customerNote: null, rooms: [] });
const split = (...bookings: Booking[]) => {
    const { upcoming, past } = splitVisits(bookings, TODAY);
    return { upcoming: upcoming.map(({ id }) => id), past: past.map(({ id }) => id) };
};

describe('splitVisits', () => {
    it.each<[BookingStatus, string, 'upcoming' | 'past']>([
        ['REQUESTED', '2026-12-24', 'upcoming'],
        ['CONFIRMED', '2026-12-24', 'upcoming'],
        ['REQUESTED', TODAY, 'upcoming'],
        ['CONFIRMED', TODAY, 'upcoming'],
        ['REQUESTED', '2026-12-22', 'past'],
        ['CONFIRMED', '2026-12-22', 'past'],
        ['COMPLETED', '2026-12-22', 'past'],
        ['COMPLETED', TODAY, 'past'],
        ['COMPLETED', '2026-12-24', 'past'],
        ['CANCELLED', '2026-12-22', 'past'],
        ['CANCELLED', TODAY, 'past'],
        ['CANCELLED', '2026-12-24', 'past'],
    ])('files a %s visit on %s under %s', (status, date, group) => {
        expect(split(booking(1, date, status))).toEqual({ upcoming: [], past: [], [group]: [1] });
    });

    it('puts the soonest upcoming visit first and the latest past visit first', () => {
        expect(
            split(
                booking(1, '2027-02-09', 'REQUESTED'),
                booking(2, '2027-01-12', 'CONFIRMED'),
                booking(3, '2026-12-28', 'REQUESTED'),
                booking(4, '2026-12-03', 'COMPLETED'),
                booking(5, '2026-11-18', 'CANCELLED'),
            ),
        ).toEqual({ upcoming: [3, 2, 1], past: [4, 5] });
    });

    it('orders two visits on the same day by time', () => {
        expect(split(booking(1, '2026-12-28', 'REQUESTED', '15:00:00'), booking(2, '2026-12-28', 'CONFIRMED', '09:00:00')).upcoming).toEqual([2, 1]);
    });

    it('compares dates across a year boundary', () => {
        expect(split(booking(1, '2027-01-01', 'CONFIRMED'), booking(2, '2025-12-31', 'CONFIRMED'))).toEqual({ upcoming: [1], past: [2] });
    });

    it('keeps every visit exactly once', () => {
        const statuses: BookingStatus[] = ['REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
        const bookings = ['2027-01-05', TODAY, '2026-12-01'].flatMap((date, d) => statuses.map((status, s) => booking(d * 4 + s, date, status)));
        const { upcoming, past } = split(...bookings);

        expect([...upcoming, ...past].sort((a, b) => a - b)).toEqual(bookings.map(({ id }) => id));
    });

    it('leaves the cached list it was given untouched', () => {
        const bookings = [booking(1, '2027-02-09', 'REQUESTED'), booking(2, '2027-01-12', 'CONFIRMED')];
        splitVisits(bookings, TODAY);
        expect(bookings.map(({ id }) => id)).toEqual([1, 2]);
    });

    it('returns two empty groups when there is nothing to split', () => {
        expect(split()).toEqual({ upcoming: [], past: [] });
    });
});

describe('photoCount', () => {
    it.each([
        [0, '0 photos'],
        [1, '1 photo'],
        [2, '2 photos'],
        [12, '12 photos'],
    ])('writes %i as "%s"', (count, text) => {
        expect(photoCount(count)).toBe(text);
    });
});

describe('roomNames', () => {
    it.each([
        [[], ''],
        [['Kitchen'], 'Kitchen'],
        [['Kitchen', 'Pantry'], 'Kitchen and Pantry'],
        [['Kitchen', 'Pantry', 'Attic'], 'Kitchen, Pantry, and Attic'],
    ])('joins %j as a sentence would', (names, text) => {
        expect(roomNames(names.map((name) => ({ name, imageUrls: [] })))).toBe(text);
    });
});

describe('weekOf', () => {
    const DECEMBER_WEEK = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'];

    it.each(DECEMBER_WEEK)('gives the same Sunday to Saturday for %s', (date) => {
        expect(weekOf(date)).toEqual(DECEMBER_WEEK);
    });

    it.each([
        ['a new year', '2027-01-02', '2026-12-27', '2027-01-02'],
        ['a leap day', '2028-03-01', '2028-02-27', '2028-03-04'],
        ['clocks going forward', '2027-03-14', '2027-03-14', '2027-03-20'],
        ['clocks going back', '2027-11-07', '2027-11-07', '2027-11-13'],
    ])('spans %s without losing or repeating a day', (_, date, first, last) => {
        const week = weekOf(date);

        expect(new Set(week).size).toBe(7);
        expect(week).toContain(date);
        expect([week[0], week[6]]).toEqual([first, last]);
    });
});
