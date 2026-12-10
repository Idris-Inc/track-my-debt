import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Vercel page routing', () => {
  it('serves the app for direct admin requests and refreshed inner pages', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
    const fallback = config.rewrites.find((rule: { source: string }) => rule.source === '/(.*)');
    expect(fallback?.destination).toBe('/index.html');
    expect(new RegExp(`^${fallback.source}$`).test('/admin')).toBe(true);
    expect(new RegExp(`^${fallback.source}$`).test('/about/leadership/presidential')).toBe(true);
  });
});