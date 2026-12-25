import { QUOTE_FORM_ERRORS as ERRORS, QUOTE_NOTE_MAX_LENGTH } from '@/admin/constants/quote-review-constants';
import { defaultExpiry, expiresAt, quoteProblem, quoteSchema } from '@/admin/utils/quote-form-utils';
import type { ApiError } from '@/lib/utils/api-request';

const TODAY = '2026-12-23';
const VISIT = '2027-01-19';
const valid = { price: '249.50', expiresOn: '2026-12-30', organizerNote: '' };

const errorsOf = (changes: Partial<typeof valid>, visit = VISIT) => {
    const { error } = quoteSchema(visit).safeParse({ ...valid, ...changes });
    return [...new Set((error?.issues ?? []).map(({ path, message }) => `${String(path[0])}: ${message}`))];
};

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 23, 14, 0));
});

afterEach(() => vi.useRealTimers());

describe('quoteSchema: price', () => {
    it.each(['1', '0.01', '249.5', '249.50', '99999999.99', ' 100 '])('accepts %j', (price) => {
        expect(errorsOf({ price })).toEqual([]);
    });

    // The API takes at most 8 digits before the point and 2 after.
    it.each(['', ' ', '0', '0.00', '-5', '10.999', '100000000', '1,000', '$5', '1e3', '.5', '5.', 'free'])('rejects %j', (price) => {
        expect(errorsOf({ price })).toEqual([`price: ${ERRORS.price}`]);
    });

    it('trims the price', () => {
        expect(quoteSchema(VISIT).parse({ ...valid, price: ' 100 ' }).price).toBe('100');
    });
});

describe('quoteSchema: last day to accept', () => {
    it.each([
        ['today', TODAY],
        ['the day of the visit', VISIT],
    ])('accepts %s', (_, expiresOn) => {
        expect(errorsOf({ expiresOn })).toEqual([]);
    });

    it.each([
        ['no day', '', ERRORS.expiresOn],
        ['yesterday', '2026-12-22', ERRORS.expired],
        ['the day after the visit', '2027-01-20', ERRORS.afterVisit],
    ])('rejects %s', (_, expiresOn, message) => {
        expect(errorsOf({ expiresOn })).toEqual([`expiresOn: ${message}`]);
    });

    it('goes by the local day, right up to midnight', () => {
        vi.setSystemTime(new Date(2026, 11, 23, 23, 59));
        expect(errorsOf({ expiresOn: TODAY })).toEqual([]);

        vi.setSystemTime(new Date(2026, 11, 24, 0, 0));
        expect(errorsOf({ expiresOn: TODAY })).toEqual([`expiresOn: ${ERRORS.expired}`]);
    });
});

describe('quoteSchema: note', () => {
    it('allows a note up to the limit, not counting spaces around it', () => {
        expect(errorsOf({ organizerNote: 'a'.repeat(QUOTE_NOTE_MAX_LENGTH) })).toEqual([]);
        expect(errorsOf({ organizerNote: ` ${'a'.repeat(QUOTE_NOTE_MAX_LENGTH)} ` })).toEqual([]);
        expect(errorsOf({ organizerNote: 'a'.repeat(QUOTE_NOTE_MAX_LENGTH + 1) })).toEqual([`organizerNote: ${ERRORS.note}`]);
    });
});

describe('defaultExpiry', () => {
    const now = new Date(2026, 11, 28, 14, 0);

    it('gives the customer a week, across the end of the year', () => {
        expect(defaultExpiry(VISIT, now)).toBe('2027-01-04');
    });

    it.each(['2026-12-28', '2027-01-03', '2027-01-04'])('never goes past a visit on %s', (visit) => {
        expect(defaultExpiry(visit, now)).toBe(visit);
    });
});

describe('expiresAt', () => {
    it('lasts until the end of the chosen day, in local time', () => {
        expect(expiresAt('2027-01-10', VISIT, '14:00:00')).toBe(new Date(2027, 0, 10, 23, 59).toISOString());
    });

    // The API refuses a quote that outlives the start of the visit.
    it('stops when the visit starts, if that is the chosen day', () => {
        expect(expiresAt(VISIT, VISIT, '14:00:00')).toBe(new Date(2027, 0, 19, 14, 0).toISOString());
    });
});

describe('quoteProblem', () => {
    it.each([
        [409, ERRORS.conflict],
        [400, ERRORS.rejected],
        [500, ERRORS.failed],
        [undefined, ERRORS.failed],
    ])('explains a %s', (status, message) => {
        expect(quoteProblem(Object.assign(new Error('raw server text'), { status }) as ApiError)).toBe(message);
    });
});
