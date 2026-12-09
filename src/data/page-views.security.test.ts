import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const env = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').flatMap(line => {
  const match = line.match(/^(VITE_[A-Z_]+)=["']?([^"'\r]+)["']?$/);
  return match ? [[match[1], match[2]]] : [];
}));
const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const visit = {
  path: '/__security_page_views_test__',
  visitor_id: 'dad99edc-7db1-48f3-b43b-36f5b7d747bd',
  device: 'desktop',
  referrer: null,
};

describe('anonymous page view permissions (live database)', () => {
  it('allows normal anonymous page counting', async () => {
    const { error } = await client.from('page_views').insert(visit);
    expect(error).toBeNull();
  });
  it('rejects external URLs as site paths', async () => {
    const { error } = await client.from('page_views').insert({ ...visit, path: 'https://example.com' });
    expect(error?.code).toBe('42501');
  });
  it('rejects personal information as the anonymous visitor identifier', async () => {
    const { error } = await client.from('page_views').insert({ ...visit, visitor_id: 'person@example.com' });
    expect(error?.code).toBe('42501');
  });
  it('rejects non-web referrers', async () => {
    const { error } = await client.from('page_views').insert({ ...visit, referrer: 'javascript:alert(1)' });
    expect(error?.code).toBe('42501');
  });
  it('prevents visitors from choosing visit times', async () => {
    const { error } = await client.from('page_views').insert({ ...visit, created_at: '2020-01-01T00:00:00Z' });
    expect(error?.code).toBe('42501');
  });
  it('prevents visitors from choosing record identifiers', async () => {
    const { error } = await client.from('page_views').insert({ ...visit, id: crypto.randomUUID() });
    expect(error?.code).toBe('42501');
  });
});