import { z } from "zod";


const email = z.email('Please enter a valid email address.');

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
    password: z.string()
        .min(8, 'Your password must be at least 8 characters.')
        .max(72, 'Your password must be 72 characters or fewer.'),
});

export type RegisterValidationType = z.infer<typeof registerValidation>
