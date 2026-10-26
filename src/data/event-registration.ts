import { z } from 'zod';

export const eventRegistrationSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  church: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});
export type RegistrationFields = z.infer<typeof eventRegistrationSchema>;
export function registrationDestination(id: string, mode: string, link = '') {
  if (mode === 'internal') return `/events/${id}/register`;
  if (mode === 'external' && /^https:\/\//.test(link)) return link;
  return '';
}