import { z } from "zod";


const email = z.email('Please enter a valid email address.');

export const loginValidation = z.object({
    email,
    password: z.string().min(1, 'Please enter your password.'),
});

export type LoginValidationSchema = z.infer<typeof loginValidation>

export const registerValidation = z.object({
    fullName: z.string().trim()
        .min(3, 'Your name must be at least 3 characters.')
        .max(30, 'Your name must be 30 characters or fewer.'),
    email,
    password: z.string()
        .min(8, 'Your password must be at least 8 characters.')
        .max(72, 'Your password must be 72 characters or fewer.'),
});

export type RegisterValidationType = z.infer<typeof registerValidation>
