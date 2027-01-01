import { z } from "zod";


const email = z.email('Please enter a valid email address.');
const zip = z.string().overwrite((value) => tidy(value)).regex(/^(?!00000)\d{5}(-\d{4})?$/, 'Please enter a 5-digit ZIP code.');
const newPassword = z.string().min(8, 'Your password must be at least 8 characters');

export const loginValidation = z.object({
    email,
    password: z.string().min(1, 'Please enter your password.'),
});

export type LoginValidationSchema = z.infer<typeof loginValidation>

export const registerValidation = z.object({
    // Trimmed first, so whitespace alone doesn't pass as a name.
    firstName: z.string().trim().min(1, 'Please fill in your first name'),
    lastName: z.string().trim().min(1, 'Please fill in your last name'),
    email,
    password: newPassword.max(72, 'Your password must be 72 characters or fewer.'),
});

export type RegisterValidationType = z.infer<typeof registerValidation>

export const forgotPasswordValidation = z.object({ email });

export const resetPasswordValidation = z.object({
    // Spaces are dropped, so a pasted "123 456" works. A string, never a number: codes can start with 0.
    code: z.string().refine((code) => /^\d{6}$/.test(code.replace(/\s/g, '')), 'Please enter the 6-digit code.'),
    // Matches the server's limit.
    password: newPassword.max(71, 'Your password must be 71 characters or fewer.'),
});

export const otherReasonValidation = z.object({
    // Trimmed first, so spaces alone don't pass as a reason.
    reason: z.string().trim().min(5, 'Please provide a reason').max(500, 'Reason cannot exceed 500 characters'),
});

export const feedbackValidation = z.object({
    stars: z.enum(['1', '2', '3', '4', '5'], 'Please choose a rating.'),
    feedback: z.string().trim().min(1, 'Please write a few words.').max(1000, 'Your feedback must be 1000 characters or fewer.'),
});

export const contactValidation = z.object({
    from: email.max(254, 'Your email must be 254 characters or fewer.'),
    message: z.string().trim().min(1, 'Please write a message.').max(1900, 'Your message must be 1900 characters or fewer.'),
});

export type ContactValidationType = z.infer<typeof contactValidation>;

const isPhone = (phone: string) => /^\+?[\d\s().-]+$/.test(phone) && /^\d{10,15}$/.test(phone.replace(/\D/g, ''));

export const visitorContactValidation = contactValidation.extend({
    name: z.string().trim().min(1, 'Please enter your name.').max(80, 'Your name must be 80 characters or fewer.'),
    phone: z.string().trim().max(25, 'Please enter a valid phone number.').refine((phone) => !phone || isPhone(phone), 'Please enter a valid phone number.'),
    zip,
    service: z.string().nullable(),
    other: z.string().trim().max(80, 'Please keep this to 80 characters or fewer.').optional(),
    message: z.string().trim().min(1, 'Please write a message.').max(1500, 'Your message must be 1500 characters or fewer.'),
});

export type VisitorContactType = z.infer<typeof visitorContactValidation>;

export type otherReasonValidationSchema = z.infer<typeof otherReasonValidation>;



export const tidy = (value: string) => value.normalize('NFC').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
export const PO_BOX = /^(p\.? ?o\.? ?box|post office box)(?![\p{L}\d])/iu;
export const PO_BOX_ERROR = 'We visit in person, so we need a street address, not a PO box.';
const PLAIN_TEXT = 'Please use only letters, numbers and simple punctuation.';

export const addressValidation = z.object({
    street: z.string().overwrite(tidy)
        .min(1, 'Please enter your street address.')
        .max(100, 'Your street must be 100 characters or fewer.')
        .refine((street) => !PO_BOX.test(street), PO_BOX_ERROR)
        .refine((street) => !street || (/\d/.test(street) && /\p{L}/u.test(street)), 'Please include the house number and street name.')
        .regex(/^([\p{L}\d][\p{L}\d .,'#/&-]*)?$/u, PLAIN_TEXT),
    unit: z.string().overwrite(tidy)
        .max(20, 'Your unit must be 20 characters or fewer.')
        .regex(/^([\p{L}\d#][\p{L}\d .#/&-]*)?$/u, PLAIN_TEXT),
    city: z.string().overwrite(tidy)
        .min(1, 'Please enter your city.')
        .max(100, 'Your city must be 100 characters or fewer.')
        .regex(/^(\p{L}[\p{L} .'-]*)?$/u, 'Please enter the city name only.'),
    state: z.string().min(1, 'Please choose your state.'),
    zip,
});

export type AddressValidationType = z.infer<typeof addressValidation>;
