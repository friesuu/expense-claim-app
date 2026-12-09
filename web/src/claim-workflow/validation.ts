import BigNumber from 'bignumber.js';
import { z } from 'zod';

const malaysiaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kuala_Lumpur',
});

export const titleSchema = z.object({
  title: z.string().trim().max(200, 'The title must be 200 characters or fewer.'),
});

export const expenseSchema = z.object({
  expenseTypeId: z.string().min(1, 'Choose an expense type.'),
  description: z
    .string()
    .trim()
    .min(1, 'Add a description.')
    .max(500, 'The description must be 500 characters or fewer.'),
  expenseDate: z
    .iso.date({ error: 'Enter a valid expense date.' })
    .refine(
      (date) => date <= malaysiaDate.format(new Date()),
      'The date cannot be in the future.',
    ),
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,19}(\.\d{1,2})?$/, 'Enter an amount like 10.50, with up to 2 decimal places.')
    .pipe(
      z.string().refine(
        (amount) => new BigNumber(amount).isGreaterThan(0),
        'Enter an amount above RM 0.00.',
      ),
    ),
});

export const rejectionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Enter a reason for rejecting this claim.')
    .max(500, 'The reason must be 500 characters or fewer.'),
});

export type TitleFields = z.infer<typeof titleSchema>;
export type ExpenseFields = z.infer<typeof expenseSchema>;
export type RejectionFields = z.infer<typeof rejectionSchema>;