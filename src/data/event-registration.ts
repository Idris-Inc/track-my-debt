import { z } from 'zod';
import type { ContentItem } from './church-content';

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

// Admin-designed registration form fields (church_content kind "registrationfield").
export const CORE_FIELD_KEYS = ['full_name', 'email', 'phone', 'church', 'notes'] as const;
export type RegistrationFieldType = 'text' | 'email' | 'tel' | 'textarea' | 'list';
export type RegistrationField = { key: string; label: string; type: RegistrationFieldType; required: boolean; options: string[]; maxLength: number; placeholder: string };

const FIELD_TYPES: RegistrationFieldType[] = ['text', 'email', 'tel', 'textarea', 'list'];
const DEFAULT_MAX: Record<RegistrationFieldType, number> = { text: 200, email: 254, tel: 40, textarea: 1000, list: 200 };

export const defaultRegistrationFields: RegistrationField[] = [
  { key: 'full_name', label: 'Jina kamili', type: 'text', required: true, options: [], maxLength: 120, placeholder: '' },
  { key: 'email', label: 'Barua pepe', type: 'email', required: true, options: [], maxLength: 254, placeholder: '' },
  { key: 'phone', label: 'Simu', type: 'tel', required: false, options: [], maxLength: 40, placeholder: '' },
  { key: 'church', label: 'Kanisa', type: 'text', required: false, options: [], maxLength: 160, placeholder: '' },
  { key: 'notes', label: 'Maelezo ya ziada', type: 'textarea', required: false, options: [], maxLength: 1000, placeholder: '' },
];

export function parseRegistrationFields(items: ContentItem[]): RegistrationField[] {
  const seen = new Set<string>();
  const fields: RegistrationField[] = [];
  for (const item of items) {
    const key = (item.data.field || '').trim().toLowerCase();
    const label = (item.data.title || '').trim();
    if (!/^[a-z][a-z0-9_]{0,30}$/.test(key) || !label || seen.has(key)) continue;
    seen.add(key);
    const type = FIELD_TYPES.includes(item.data.type as RegistrationFieldType) ? item.data.type as RegistrationFieldType : 'text';
    fields.push({
      key,
      label,
      type,
      required: item.data.required === 'yes',
      options: type === 'list' ? (item.data.options || '').split('|').map(o => o.trim()).filter(Boolean).slice(0, 40) : [],
      maxLength: DEFAULT_MAX[type],
      placeholder: item.data.placeholder || '',
    });
  }
  return fields.length ? fields : defaultRegistrationFields;
}

export function registrationSchemaFor(fields: RegistrationField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    let base = z.string().trim().max(field.maxLength);
    if (field.type === 'email') base = base.email();
    if (field.required) base = base.min(field.key === 'full_name' ? 2 : 1);
    shape[field.key] = field.required ? base : base.or(z.literal(''));
  }
  return z.object(shape);
}

// Core keys map to the register_for_event function parameters; extra answers join the notes text.
export function splitRegistrationValues(fields: RegistrationField[], values: Record<string, string>) {
  const core: RegistrationFields = {
    full_name: values.full_name || '',
    email: values.email || '',
    phone: values.phone || '',
    church: values.church || '',
    notes: values.notes || '',
  };
  const extras = fields
    .filter(f => !(CORE_FIELD_KEYS as readonly string[]).includes(f.key) && values[f.key])
    .map(f => `${f.label}: ${values[f.key]}`);
  const notes = [core.notes, ...extras].filter(Boolean).join('\n').slice(0, 1000);
  return { ...core, notes };
}
