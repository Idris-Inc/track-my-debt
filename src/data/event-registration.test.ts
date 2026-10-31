import { describe, it, expect } from 'vitest';
import { eventRegistrationSchema, registrationDestination, parseRegistrationFields, registrationSchemaFor, splitRegistrationValues, defaultRegistrationFields } from './event-registration';
import { mergeRegistrationDefaults, type ContentItem } from './church-content';

const fieldItem = (data: Record<string, string>, position = 0): ContentItem => ({ id: `f-${data.field}`, kind: 'registrationfield', position, published: true, data });

describe('event registration', () => {
  it('links enabled internal registration to the event form', () => {
    expect(registrationDestination('event-123', 'internal')).toBe('/events/event-123/register');
  });
  it('does not link disabled registration', () => {
    expect(registrationDestination('event-123', 'none', 'https://forms.google.com')).toBe('');
  });
  it('allows only secure external registration links', () => {
    expect(registrationDestination('event-123', 'external', 'javascript:alert(1)')).toBe('');
    expect(registrationDestination('event-123', 'external', 'https://forms.google.com')).toBe('https://forms.google.com');
  });
  it('rejects malformed registration details', () => {
    expect(eventRegistrationSchema.safeParse({ full_name: 'A', email: 'invalid', phone: '', church: '', notes: '' }).success).toBe(false);
  });
});

describe('admin-designed registration fields', () => {
  it('falls back to the default form when no fields are defined', () => {
    expect(parseRegistrationFields([])).toEqual(defaultRegistrationFields);
  });
  it('builds fields from admin content, skipping invalid or duplicate keys', () => {
    const fields = parseRegistrationFields([
      fieldItem({ field: 'full_name', title: 'Jina kamili', type: 'text', required: 'yes' }),
      fieldItem({ field: 'Bad Key!', title: 'Broken', type: 'text', required: 'no' }),
      fieldItem({ field: 'full_name', title: 'Duplicate', type: 'text', required: 'no' }),
      fieldItem({ field: 'meal', title: 'Chakula', type: 'list', required: 'no', options: 'Mboga | Nyama ' }),
    ]);
    expect(fields.map(f => f.key)).toEqual(['full_name', 'meal']);
    expect(fields[1].options).toEqual(['Mboga', 'Nyama']);
  });
  it('validates required and email fields from the admin design', () => {
    const fields = parseRegistrationFields([
      fieldItem({ field: 'full_name', title: 'Jina', type: 'text', required: 'yes' }),
      fieldItem({ field: 'email', title: 'Barua pepe', type: 'email', required: 'yes' }),
      fieldItem({ field: 'meal', title: 'Chakula', type: 'list', required: 'no' }),
    ]);
    const schema = registrationSchemaFor(fields);
    expect(schema.safeParse({ full_name: '', email: 'bad', meal: '' }).success).toBe(false);
    expect(schema.safeParse({ full_name: 'Asha Juma', email: 'asha@example.com', meal: '' }).success).toBe(true);
  });
  it('keeps core columns and folds extra answers into the notes', () => {
    const fields = parseRegistrationFields([
      fieldItem({ field: 'full_name', title: 'Jina', type: 'text', required: 'yes' }),
      fieldItem({ field: 'email', title: 'Barua pepe', type: 'email', required: 'yes' }),
      fieldItem({ field: 'meal', title: 'Chakula', type: 'list', required: 'no' }),
    ]);
    const result = splitRegistrationValues(fields, { full_name: 'Asha Juma', email: 'asha@example.com', meal: 'Mboga' });
    expect(result.full_name).toBe('Asha Juma');
    expect(result.notes).toBe('Chakula: Mboga');
  });
});

describe('registration form merge safety net', () => {
  it('keeps the standard fields when only one custom field is saved', () => {
    const saved = [fieldItem({ field: 'meal', title: 'Chakula', type: 'list', required: 'no', options: 'Mboga' }, 9)];
    const merged = mergeRegistrationDefaults(saved);
    expect(merged.map(f => f.data.field)).toEqual(['full_name', 'email', 'phone', 'church', 'notes', 'meal']);
  });
  it('does not duplicate fields the admin already saved', () => {
    const saved = defaultRegistrationFields.map((f, i) => fieldItem({ field: f.key, title: f.label, type: f.type, required: f.required ? 'yes' : 'no' }, i));
    const merged = mergeRegistrationDefaults(saved);
    expect(merged.map(f => f.data.field).sort()).toEqual(['church', 'email', 'full_name', 'notes', 'phone']);
  });
});