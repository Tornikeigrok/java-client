import { z } from "zod";


const email = z.email('Please enter a valid email address.');
const newPassword = z.string().min(8, 'Your password must be at least 8 characters.');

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

export type otherReasonValidationSchema = z.infer<typeof otherReasonValidation>;

