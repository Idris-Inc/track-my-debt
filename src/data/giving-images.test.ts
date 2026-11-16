import { afterEach, expect, it, vi } from 'vitest';
import { resolveContent } from './church-content';
import { supabase } from '@/integrations/supabase/client';

afterEach(() => vi.restoreAllMocks());

it('never replaces an unavailable payment-details image with a church photo', async () => {
  vi.spyOn(supabase.storage, 'from').mockReturnValue({ createSignedUrls: vi.fn().mockResolvedValue({ data: [] }) } as unknown as ReturnType<typeof supabase.storage.from>);
  const [home] = await resolveContent([{ id: 'home', kind: 'home', published: true, position: 0, data: { bankDetailsImage: 'storage:bank.png', mobileDetailsImage: 'storage:mobile.png' } }]);
  expect(home.data.bankDetailsImage).toBe('');
  expect(home.data.mobileDetailsImage).toBe('');
});

it('resolves both payment images to their own full-size URLs', async () => {
  vi.spyOn(supabase.storage, 'from').mockReturnValue({ createSignedUrls: vi.fn().mockResolvedValue({ data: [{ path: 'bank.png', signedUrl: 'https://example.test/bank.png' }, { path: 'mobile.png', signedUrl: 'https://example.test/mobile.png' }] }) } as unknown as ReturnType<typeof supabase.storage.from>);
  const [home] = await resolveContent([{ id: 'home', kind: 'home', published: true, position: 0, data: { bankDetailsImage: 'storage:bank.png', mobileDetailsImage: 'storage:mobile.png' } }]);
  expect(home.data.bankDetailsImage).toBe('https://example.test/bank.png');
  expect(home.data.mobileDetailsImage).toBe('https://example.test/mobile.png');
});