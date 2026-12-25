import { loginValidation, otherReasonValidation, registerValidation } from '@/lib/utils/input-validation';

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
            password: 'Your password must be at least 8 characters.',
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
