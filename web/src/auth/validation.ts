import { z } from 'zod';

export const loginSchema = z.object({
    email: z
    .string()
    .trim()
    .pipe(z.email("Please enter a valid email address")),
    password: z
    .string()
    .min(1, 'Enter your password')
    .max(128, 'The assword must be 128 characters or fewer')
});

export type LoginFields = z.infer<typeof loginSchema>;