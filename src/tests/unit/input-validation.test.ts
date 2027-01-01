import { MAX_CONTACT_MESSAGE_LENGTH, MAX_VISITOR_MESSAGE_LENGTH, OTHER_SERVICE } from '@/components/contact/constants/contact-constants';
import { MAX_FEEDBACK_LENGTH } from '@/components/settings/constants/feedback-constants';
import { addressValidation, contactValidation, feedbackValidation, loginValidation, otherReasonValidation, registerValidation, visitorContactValidation } from '@/lib/utils/input-validation';

// Returns the first error message per field, or {} when the input is valid.
const fieldErrors = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
    Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path[0], issue.message]));

describe('loginValidation', () => {
    const valid = { email: 'jane@example.com', password: 'x' };

    it('accepts a valid email and any non-empty password', () => {
        expect(loginValidation.safeParse(valid).success).toBe(true);
    });

    it('does not enforce password length, so existing passwords still work', () => {
        expect(loginValidation.safeParse({ ...valid, password: 'a' }).success).toBe(true);
        expect(loginValidation.safeParse({ ...valid, password: 'a'.repeat(200) }).success).toBe(true);
    });

    it.each(['', 'jane', 'jane@', '@example.com', 'jane example.com'])('rejects the email %j', (email) => {
        expect(fieldErrors(loginValidation.safeParse({ ...valid, email }))).toEqual({
            email: 'Please enter a valid email address.',
        });
    });

    it('rejects an empty password', () => {
        expect(fieldErrors(loginValidation.safeParse({ ...valid, password: '' }))).toEqual({
            password: 'Please enter your password.',
        });
    });

    it('reports every invalid field at once', () => {
        expect(Object.keys(fieldErrors(loginValidation.safeParse({ email: '', password: '' })))).toEqual(['email', 'password']);
    });
});

describe('registerValidation', () => {
    const valid = { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com', password: 'correct-horse' };

    it('accepts valid details', () => {
        expect(registerValidation.safeParse(valid).success).toBe(true);
    });

    it('trims both names before checking and returning them', () => {
        const result = registerValidation.safeParse({ ...valid, firstName: '  Jane ', lastName: ' Doe  ' });
        expect(result.data?.firstName).toBe('Jane');
        expect(result.data?.lastName).toBe('Doe');
    });

    it('rejects empty or whitespace-only names', () => {
        expect(fieldErrors(registerValidation.safeParse({ ...valid, firstName: '', lastName: '   ' }))).toEqual({
            firstName: 'Please fill in your first name',
            lastName: 'Please fill in your last name',
        });
    });

    it('enforces the password length bounds', () => {
        expect(registerValidation.safeParse({ ...valid, password: 'a'.repeat(8) }).success).toBe(true);
        // 72 bytes is bcrypt's input limit; anything longer would be silently truncated.
        expect(registerValidation.safeParse({ ...valid, password: 'a'.repeat(72) }).success).toBe(true);
        expect(fieldErrors(registerValidation.safeParse({ ...valid, password: 'a'.repeat(7) }))).toEqual({
            password: 'Your password must be at least 8 characters',
        });
        expect(fieldErrors(registerValidation.safeParse({ ...valid, password: 'a'.repeat(73) }))).toEqual({
            password: 'Your password must be 72 characters or fewer.',
        });
    });

    it('rejects an invalid email', () => {
        expect(fieldErrors(registerValidation.safeParse({ ...valid, email: 'jane' }))).toEqual({
            email: 'Please enter a valid email address.',
        });
    });
});

describe('otherReasonValidation', () => {
    it('trims the reason', () => {
        expect(otherReasonValidation.parse({ reason: '  moving away ' })).toEqual({ reason: 'moving away' });
    });

    it.each(['', '      ', ' abcd '])('rejects %j as too short', (reason) => {
        expect(fieldErrors(otherReasonValidation.safeParse({ reason }))).toEqual({ reason: 'Please provide a reason' });
    });

    // The server's limit is the same.
    it('allows 500 characters and no more', () => {
        expect(otherReasonValidation.safeParse({ reason: 'a'.repeat(500) }).success).toBe(true);
        expect(fieldErrors(otherReasonValidation.safeParse({ reason: 'a'.repeat(501) }))).toEqual({ reason: 'Reason cannot exceed 500 characters' });
    });
});

describe('feedbackValidation', () => {
    const valid = { stars: '5', feedback: 'Loved it' };

    it('trims the message', () => {
        expect(feedbackValidation.parse({ ...valid, feedback: '  Loved it ' })).toEqual(valid);
    });

    it.each([null, undefined, '', '0', '6', '4.5'])('rejects %j as a rating', (stars) => {
        expect(fieldErrors(feedbackValidation.safeParse({ ...valid, stars }))).toEqual({ stars: 'Please choose a rating.' });
    });

    it.each(['', '   '])('rejects %j as a message', (feedback) => {
        expect(fieldErrors(feedbackValidation.safeParse({ ...valid, feedback }))).toEqual({ feedback: 'Please write a few words.' });
    });

    it('allows as many characters as the message box, and no more', () => {
        expect(feedbackValidation.safeParse({ ...valid, feedback: 'a'.repeat(MAX_FEEDBACK_LENGTH) }).success).toBe(true);
        expect(fieldErrors(feedbackValidation.safeParse({ ...valid, feedback: 'a'.repeat(MAX_FEEDBACK_LENGTH + 1) }))).toEqual({
            feedback: 'Your feedback must be 1000 characters or fewer.',
        });
    });
});

describe('addressValidation', () => {
    const valid = { street: '12 Main St', unit: '', city: 'New York', state: 'NY', zip: '10001' };
    const errors = (change: Partial<typeof valid>) => fieldErrors(addressValidation.safeParse({ ...valid, ...change }));
    const PLAIN_TEXT = 'Please use only letters, numbers and simple punctuation.';

    it('tidies spaces and the curly apostrophe phones type', () => {
        expect(addressValidation.parse({ street: '  12  O\u2019Farrell\u00A0St ', unit: ' Apt  4B ', city: ' New  York ', state: 'NY', zip: ' 10001 ' })).toEqual({
            street: "12 O'Farrell St", unit: 'Apt 4B', city: 'New York', state: 'NY', zip: '10001',
        });
    });

    it('reports every missing field except the optional unit', () => {
        expect(errors({ street: ' ', unit: ' ', city: '', state: '', zip: '' })).toEqual({
            street: 'Please enter your street address.',
            city: 'Please enter your city.',
            state: 'Please choose your state.',
            zip: 'Please enter a 5-digit ZIP code.',
        });
    });

    it.each(['1 A', '221B Baker St.', 'N6W23001 Bluemound Rd', "123 1/2 O'Farrell St", '45-10 21st St', '350 5th Ave, Floor 3', '8 Pe\u00F1a Blvd', '12 PO Boxwood Ln', '9 Post Office Rd'])(
        'accepts the street %j', (street) => expect(errors({ street })).toEqual({}),
    );

    it.each(['PO Box 12', 'po box 12', 'P.O. Box 12', 'P. O. Box 12', 'P O Box 12', 'POBox 12', '  PO  Box 12', 'Post Office Box 12'])(
        'refuses the PO box %j', (street) => expect(errors({ street })).toEqual({ street: 'We visit in person, so we need a street address, not a PO box.' }),
    );

    it.each(['Main St', '12345'])('needs a house number and a name, not %j', (street) => {
        expect(errors({ street })).toEqual({ street: 'Please include the house number and street name.' });
    });

    it.each(['#12 Main St', '12 Main St <script>', '12 Main St; DROP'])('refuses odd characters in the street %j', (street) => {
        expect(errors({ street })).toEqual({ street: PLAIN_TEXT });
    });

    it.each(['4B', '#4', 'Apt 4-B', 'Bldg 2 / 14'])('accepts the unit %j', (unit) => expect(errors({ unit })).toEqual({}));
    it.each(['<4B>', '-4', '4B; gate 12'])('refuses the unit %j', (unit) => expect(errors({ unit })).toEqual({ unit: PLAIN_TEXT }));

    it.each(['St. Paul', 'Winston-Salem', "Coeur d'Alene", 'Ca\u00F1on City'])('accepts the city %j', (city) => expect(errors({ city })).toEqual({}));
    it.each(['10001', 'New York 1', '-York', 'New York, NY'])('refuses the city %j', (city) => {
        expect(errors({ city })).toEqual({ city: 'Please enter the city name only.' });
    });

    it.each(['02134', '00501', '10001-1234'])('accepts the ZIP %j and keeps it as text', (zip) => {
        expect(addressValidation.parse({ ...valid, zip }).zip).toBe(zip);
    });
    it.each(['1000', '100011', '1000a', '10001-', '10001-123', '10001 1234', '00000'])('refuses the ZIP %j', (zip) => {
        expect(errors({ zip })).toEqual({ zip: 'Please enter a 5-digit ZIP code.' });
    });

    it('has the same length limits as the API', () => {
        expect(errors({ street: `1 ${'a'.repeat(98)}`, unit: '4'.repeat(20), city: 'a'.repeat(100) })).toEqual({});
        expect(errors({ street: `1 ${'a'.repeat(99)}`, unit: '4'.repeat(21), city: 'a'.repeat(101) })).toEqual({
            street: 'Your street must be 100 characters or fewer.',
            unit: 'Your unit must be 20 characters or fewer.',
            city: 'Your city must be 100 characters or fewer.',
        });
    });
});

describe('contactValidation', () => {
    const valid = { from: 'jane@example.com', message: 'Hello' };
    const errors = (changes: Partial<typeof valid>) => fieldErrors(contactValidation.safeParse({ ...valid, ...changes }));

    it('accepts an email and a message, and trims the message', () => {
        expect(contactValidation.parse({ ...valid, message: '  Two\nlines \n' })).toEqual({ ...valid, message: 'Two\nlines' });
    });

    it.each(['', 'jane', 'jane@', '@example.com'])('refuses the email %j', (from) => {
        expect(errors({ from })).toEqual({ from: 'Please enter a valid email address.' });
    });

    it.each(['', '   ', '\n\n'])('refuses the message %j', (message) => {
        expect(errors({ message })).toEqual({ message: 'Please write a message.' });
    });

    it('allows a message as long as the field does, and no longer', () => {
        expect(errors({ message: 'a'.repeat(MAX_CONTACT_MESSAGE_LENGTH) })).toEqual({});
        expect(errors({ message: 'a'.repeat(MAX_CONTACT_MESSAGE_LENGTH + 1) })).toEqual({
            message: `Your message must be ${MAX_CONTACT_MESSAGE_LENGTH} characters or fewer.`,
        });
    });

    it('refuses an email longer than the API takes', () => {
        const domain = `${'b'.repeat(60)}.${'c'.repeat(60)}.${'d'.repeat(60)}.com`;
        expect(errors({ from: `${'a'.repeat(100)}@${domain}` })).toEqual({ from: 'Your email must be 254 characters or fewer.' });
    });
});

describe('visitorContactValidation', () => {
    const valid = { name: 'Sam Lee', from: 'sam@example.com', phone: '', zip: '20852', service: '', other: '', message: 'Hello' };
    const errors = (changes: Partial<typeof valid>) => fieldErrors(visitorContactValidation.safeParse({ ...valid, ...changes }));

    it('accepts a visitor without a phone number or a service', () => {
        expect(errors({})).toEqual({});
    });

    it('trims what was typed', () => {
        expect(visitorContactValidation.parse({ ...valid, name: ' Sam Lee ', phone: ' 3015550100 ', zip: ' 20852 ', other: ' Attic ', message: ' Hello ' })).toEqual({
            ...valid,
            phone: '3015550100',
            other: 'Attic',
        });
    });

    it('names every required field that is missing', () => {
        expect(errors({ name: '  ', from: '', zip: '', message: '  ' })).toEqual({
            name: 'Please enter your name.',
            from: 'Please enter a valid email address.',
            zip: 'Please enter a 5-digit ZIP code.',
            message: 'Please write a message.',
        });
    });

    it.each(['3015550100', '(301) 555-0100', '301.555.0100', '+1 301 555 0100'])('accepts the phone number %s', (phone) => {
        expect(errors({ phone })).toEqual({});
    });

    it.each(['555-0100', 'call me', '301555010a', '1234567890123456'])('refuses the phone number %s', (phone) => {
        expect(errors({ phone })).toEqual({ phone: 'Please enter a valid phone number.' });
    });

    it.each(['2085', '208521', '00000', 'abcde'])('refuses the ZIP code %s', (zip) => {
        expect(errors({ zip })).toEqual({ zip: 'Please enter a 5-digit ZIP code.' });
    });

    it('accepts a ZIP+4 code', () => {
        expect(errors({ zip: '20852-1234' })).toEqual({});
    });

    it('does not insist on details for something else', () => {
        expect(errors({ service: OTHER_SERVICE, other: '' })).toEqual({});
    });

    it('limits how long something else can be', () => {
        expect(errors({ other: 'a'.repeat(80) })).toEqual({});
        expect(errors({ other: 'a'.repeat(81) })).toEqual({ other: 'Please keep this to 80 characters or fewer.' });
    });

    it('allows a name and a message as long as the fields do, and no longer', () => {
        expect(errors({ name: 'a'.repeat(80), message: 'a'.repeat(MAX_VISITOR_MESSAGE_LENGTH) })).toEqual({});
        expect(errors({ name: 'a'.repeat(81), message: 'a'.repeat(MAX_VISITOR_MESSAGE_LENGTH + 1) })).toEqual({
            name: 'Your name must be 80 characters or fewer.',
            message: `Your message must be ${MAX_VISITOR_MESSAGE_LENGTH} characters or fewer.`,
        });
    });
});
