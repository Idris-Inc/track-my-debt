import { describe, it, expect } from 'vitest';
import { eventRegistrationSchema, registrationDestination } from './event-registration';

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