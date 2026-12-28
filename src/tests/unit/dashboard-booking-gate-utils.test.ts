import type { Booking } from '@/components/dashboard/hooks/use-book-visit';
import { bookingBlocker, hasMaxRequests } from '@/components/dashboard/utils/dashboard-booking-gate-utils';
import { MAX_OPEN_REQUESTS } from '@/constants/open-requests';
import { noAddress, testAddress } from '../utils/address';
import { testUser } from '../utils/user';

const address = { ...testAddress, unit: null };

describe('bookingBlocker', () => {
    it('lets a verified customer with an address book, with or without a unit', () => {
        expect(bookingBlocker({ ...testUser, ...address })).toBeNull();
        expect(bookingBlocker({ ...testUser, ...address, unit: 'Apt 4B' })).toBeNull();
    });

    it('asks for the email first, then the address', () => {
        expect(bookingBlocker({ ...testUser, ...noAddress, verified: false })).toBe('email');
        expect(bookingBlocker({ ...testUser, ...noAddress })).toBe('address');
    });

    it.each(['street', 'city', 'state', 'zip'])('needs the %s', (part) => {
        expect(bookingBlocker({ ...testUser, ...address, [part]: null })).toBe('address');
        expect(bookingBlocker({ ...testUser, ...address, [part]: ' ' })).toBe('address');
    });

    it('does not ask for an address before the server has said whether there is one', () => {
        expect(bookingBlocker(testUser)).toBeNull();
    });

    it('stops a ready customer who has too many requests, after what they still owe', () => {
        expect(bookingBlocker({ ...testUser, ...address }, true)).toBe('requests');
        expect(bookingBlocker({ ...testUser, ...noAddress }, true)).toBe('address');
        expect(bookingBlocker({ ...testUser, ...address, verified: false }, true)).toBe('email');
    });
});

describe('hasMaxRequests', () => {
    const TODAY = '2026-12-23';
    const requests = (count: number, changes: Partial<Booking> = {}): Booking[] =>
        Array.from({ length: count }, (_, id) => ({ id, date: '2026-12-28', time: '09:00:00', status: 'REQUESTED', customerNote: null, rooms: [], ...changes }));

    it('allows as many open requests as the server does', () => {
        expect(MAX_OPEN_REQUESTS).toBe(2);
    });

    it.each([
        [0, false],
        [MAX_OPEN_REQUESTS - 1, false],
        [MAX_OPEN_REQUESTS, true],
        [MAX_OPEN_REQUESTS + 1, true],
    ])('answers for %i open requests', (count, max) => {
        expect(hasMaxRequests(requests(count), TODAY)).toBe(max);
    });

    it.each(['CONFIRMED', 'COMPLETED', 'CANCELLED'] as const)('does not count %s visits', (status) => {
        expect(hasMaxRequests([...requests(1), ...requests(5, { status })], TODAY)).toBe(false);
    });

    it('counts a request for today, but not one whose day has passed', () => {
        expect(hasMaxRequests(requests(MAX_OPEN_REQUESTS, { date: TODAY }), TODAY)).toBe(true);
        expect(hasMaxRequests(requests(MAX_OPEN_REQUESTS, { date: '2026-12-22' }), TODAY)).toBe(false);
    });
});
