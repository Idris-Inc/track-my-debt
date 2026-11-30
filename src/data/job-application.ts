import { z } from 'zod';

export const applicationSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40),
  cv_link: z.union([z.literal(''), z.string().trim().url().max(500).refine(value => value.startsWith('https://'))]),
  message: z.string().trim().max(4000),
});
export type ApplicationValues = z.infer<typeof applicationSchema>;
export const applicationStatuses = ['new', 'reviewing', 'shortlisted', 'closed'] as const;