import { ADDRESS_MODAL_COPY, ADDRESS_PARAM, ADDRESS_PARAM_VALUE, US_STATES } from '@/components/settings/constants/address-constants';
import { addressErrorMessage, addressLines } from '@/components/settings/utils/address-utils';
import { ADD_ADDRESS_ROUTE } from '@/components/dashboard/constants/dashboard-address-constants';
import type { ApiError } from '@/lib/utils/api-request';
import { noAddress, testAddress } from '../utils/address';

const apiError = (status?: number) => Object.assign(new Error('Nope'), { status }) as ApiError;

describe('addressLines', () => {
    it('writes the address the way it goes on an envelope', () => {
        expect(addressLines(testAddress)).toEqual(['12 Main St, Apt 4B', 'New York, NY 10001']);
    });

    it.each([null, '', undefined])('leaves no stray comma when the unit is %j', (unit) => {
        expect(addressLines({ ...testAddress, unit })[0]).toBe('12 Main St');
    });

    it.each([
        [{ city: 'New York' }, 'New York'],
        [{ state: 'NY' }, 'NY'],
        [{ zip: '10001' }, '10001'],
        [{ city: 'New York', zip: '10001' }, 'New York 10001'],
        [{ state: 'NY', zip: '10001' }, 'NY 10001'],
    ])('reads well half filled in: %j', (parts, line) => {
        expect(addressLines(parts)).toEqual(['', line]);
    });

    it('is empty without an address', () => {
        expect(addressLines(noAddress)).toEqual(['', '']);
        expect(addressLines({})).toEqual(['', '']);
    });
});

describe('addressErrorMessage', () => {
    const { errors } = ADDRESS_MODAL_COPY;

    it.each([
        [undefined, errors.network],
        [400, errors.invalid],
        [401, errors.generic],
        [404, errors.generic],
        [500, errors.generic],
    ])('explains a %s', (status, message) => {
        expect(addressErrorMessage(apiError(status))).toBe(message);
    });
});

describe('US_STATES', () => {
    it('offers exactly the states the API accepts', () => {
        expect(US_STATES.map(([code]) => code).sort()).toEqual(
            ('AK AL AR AZ CA CO CT DC DE FL GA HI IA ID IL IN KS KY LA MA MD ME MI MN MO MS MT NC ND NE NH NJ NM NV NY OH OK OR PA RI SC SD '
                + 'TN TX UT VA VT WA WI WV WY').split(' '),
        );
    });

    it('lists them by name, each once', () => {
        const names = US_STATES.map(([, name]) => name);
        expect(new Set(names).size).toBe(US_STATES.length);
        expect(names).toEqual([...names].sort());
    });
});

describe('ADD_ADDRESS_ROUTE', () => {
    it('carries the parameter that opens the address window', () => {
        const url = new URL(ADD_ADDRESS_ROUTE, 'http://localhost');
        expect(url.pathname).toBe('/dashboard/settings');
        expect(url.searchParams.get(ADDRESS_PARAM)).toBe(ADDRESS_PARAM_VALUE);
    });
});
