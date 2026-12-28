import { QUOTE_COPY, QUOTE_ERRORS } from '@/components/quotes/constants/quotes-constants';
import { answerProblem, daysUntil, formatPrice, isMissing, quoteStage } from '@/components/quotes/utils/quotes-utils';
import type { Quote, QuoteStage } from '@/components/quotes/hooks/use-quote';
import type { ApiError } from '@/lib/utils/api-request';

const failure = (status?: number) => Object.assign(new Error('raw server text'), { status }) as ApiError;

describe('formatPrice', () => {
    it.each([
        [350, '$350'],
        [249.5, '$249.50'],
        [0.01, '$0.01'],
        [100.1, '$100.10'],
        [1000, '$1,000'],
        [12350.5, '$12,350.50'],
    ])('writes %d as %s', (price, text) => {
        expect(formatPrice(price)).toBe(text);
    });
});

describe('daysUntil', () => {
    it.each([
        ['later the same day', new Date(2026, 11, 23, 0, 1), new Date(2026, 11, 23, 23, 59), 0],
        ['two minutes later, but tomorrow', new Date(2026, 11, 23, 23, 59), new Date(2026, 11, 24, 0, 1), 1],
        ['a week, over the new year', new Date(2026, 11, 28, 14, 0), new Date(2027, 0, 4, 9, 0), 7],
        ['yesterday', new Date(2026, 11, 23, 0, 1), new Date(2026, 11, 22, 23, 59), -1],
        // Wherever the clocks change in these months, no day may be lost or gained.
        ['over a change to summer time', new Date(2027, 1, 20), new Date(2027, 3, 20), 59],
        ['over a change to winter time', new Date(2027, 8, 20), new Date(2027, 10, 20), 61],
    ])('counts calendar days: %s', (_, now, end, days) => {
        expect(daysUntil(end, now)).toBe(days);
    });
});

describe('daysLeft', () => {
    it.each([
        [-1, 'Ends today'],
        [0, 'Ends today'],
        [1, 'Ends tomorrow'],
        [2, '2 days left'],
    ])('puts %i into words', (days, text) => {
        expect(QUOTE_COPY.daysLeft(days)).toBe(text);
    });
});

describe('quote failures', () => {
    it.each([
        [404, true],
        [400, true],
        [401, false],
        [500, false],
        [undefined, false],
    ])('a %s means there is no such quote: %s', (status, missing) => {
        expect(isMissing(failure(status))).toBe(missing);
    });

    it.each([
        [409, QUOTE_ERRORS.closed],
        [500, QUOTE_ERRORS.answer],
        [undefined, QUOTE_ERRORS.answer],
    ])('explains a %s when answering', (status, message) => {
        expect(answerProblem(failure(status))).toBe(message);
    });
});

describe('quoteStage', () => {
    it.each<[Quote['status'], Quote['bookingStatus'], QuoteStage]>([
        ['SENT', 'REQUESTED', 'SENT'],
        ['ACCEPTED', 'CONFIRMED', 'ACCEPTED'],
        ['ACCEPTED', 'COMPLETED', 'COMPLETED'],
        ['ACCEPTED', 'CANCELLED', 'CANCELLED'],
        ['DECLINED', 'CANCELLED', 'DECLINED'],
        ['EXPIRED', 'CANCELLED', 'EXPIRED'],
    ])('puts a %s quote for a %s visit at %s', (status, bookingStatus, stage) => {
        expect(quoteStage({ status, bookingStatus })).toBe(stage);
    });
});
