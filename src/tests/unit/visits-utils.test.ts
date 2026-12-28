import type { Booking, BookingStatus } from '@/components/dashboard/hooks/use-book-visit';
import { CANCELLED_TOAST, CHANGE_ERROR } from '@/components/visits/constants/visits-constants';
import { cancellationResult, changeProblem, isLateChange, photoCount, rescheduleBlocker, roomNames, splitVisits, visitTime } from '@/components/visits/utils/visits-utils';
import type { ApiError } from '@/lib/utils/api-request';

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

describe('visitTime', () => {
    it.each([
        ['2026-12-28', '13:00:00', 'Monday, December 28 at 1:00 pm'],
        ['2027-01-01', '09:30', 'Friday, January 1 at 9:30 am'],
    ])('writes %s %s as "%s"', (date, time, text) => {
        expect(visitTime(date, time)).toBe(text);
    });
});

describe('isLateChange', () => {
    const now = new Date(2026, 11, 31, 14, 0);

    it.each([
        ['a second more than 24 hours ahead', '2027-01-01', '14:00:01', false],
        ['exactly 24 hours ahead', '2027-01-01', '14:00:00', false],
        ['a second less than 24 hours ahead', '2027-01-01', '13:59:59', true],
        ['later today', '2026-12-31', '18:00:00', true],
        ['already started', '2026-12-31', '13:00:00', true],
    ])('judges a visit %s', (_, date, time, late) => {
        expect(isLateChange({ date, time }, now)).toBe(late);
    });
});

describe('changeProblem', () => {
    it.each([
        [400, 'from the server'],
        [409, 'from the server'],
        [401, CHANGE_ERROR],
        [404, CHANGE_ERROR],
        [500, CHANGE_ERROR],
        [undefined, CHANGE_ERROR],
    ])('explains a %s', (status, message) => {
        expect(changeProblem(Object.assign(new Error('from the server'), { status }) as ApiError)).toBe(message);
    });
});

describe('cancellationResult', () => {
    it.each([
        ['nothing was paid', { fee: 0, refund: 0 }, CANCELLED_TOAST.none],
        ['everything comes back', { fee: 0, refund: 70 }, CANCELLED_TOAST.refund('$70')],
        ['part of it comes back', { fee: 35, refund: 14.9 }, CANCELLED_TOAST.partial('$35', '$14.90')],
        ['the fee took all of it', { fee: 20, refund: 0 }, CANCELLED_TOAST.fee('$20')],
    ])('says so when %s', (_, result, text) => {
        expect(cancellationResult(result)).toBe(text);
    });
});

describe('rescheduleBlocker', () => {
    const now = new Date(2026, 11, 23, 14, 0);
    const visit = (date: string, reschedulesLeft?: number): Booking => ({
        id: 1, date, time: '13:00:00', status: 'CONFIRMED', customerNote: null, rooms: [], reschedulesLeft,
    });

    it.each([
        ['with moves left', '2026-12-28', 1, null],
        ['before the server says how many moves are left', '2026-12-28', undefined, null],
        ['with no moves left', '2026-12-28', 0, 'limit'],
        ['less than 24 hours ahead', '2026-12-24', 1, 'late'],
        ['less than 24 hours ahead with no moves left', '2026-12-24', 0, 'late'],
    ])('judges a visit %s', (_, date, left, blocker) => {
        expect(rescheduleBlocker(visit(date, left), now)).toBe(blocker);
    });
});
