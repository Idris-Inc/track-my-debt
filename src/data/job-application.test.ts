import { describe, it, expect } from 'vitest';
import { applicationSchema } from './job-application';

describe('saved vacancy applications', () => {
  const values = { full_name: 'Test Applicant', email: 'applicant@example.com', phone: '', cv_link: '', message: 'My application' };
  it('accepts an application for on-site submission without an external form', () => {
    expect(applicationSchema.parse(values)).toEqual(values);
  });
  it('rejects invalid email addresses before submission', () => {
    expect(applicationSchema.safeParse({ ...values, email: 'invalid' }).success).toBe(false);
  });
  it('rejects unsafe CV links', () => {
    expect(applicationSchema.safeParse({ ...values, cv_link: 'javascript:alert(1)' }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...values, cv_link: 'https://example.com/cv.pdf' }).success).toBe(true);
  });
});