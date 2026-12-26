import { bookingBlocker } from '@/components/dashboard/utils/dashboard-booking-gate-utils';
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
});
