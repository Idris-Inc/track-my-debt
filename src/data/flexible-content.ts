export type SocialLink = { label: string; href: string; icon: string };
export const socialPlatforms = ['facebook', 'instagram', 'youtube', 'x', 'whatsapp', 'linkedin', 'telegram', 'tiktok', 'website'];
export function parseSocialLinks(value = ''): SocialLink[] {
  try { const rows: unknown = JSON.parse(value); return Array.isArray(rows) ? rows.filter((r): r is SocialLink => Boolean(r && typeof r.label === 'string' && typeof r.href === 'string' && typeof r.icon === 'string')) : []; } catch { return []; }
}
export function socialLinksFor(data: Record<string, string>): SocialLink[] {
  const legacy = socialPlatforms.filter(k => /^https:\/\//.test(data[k] || '')).map(k => ({ label: k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1), href: data[k], icon: k }));
  return [...legacy, ...parseSocialLinks(data.socialLinks)].filter(r => /^https:\/\//.test(r.href));
}
export function givingAccounts(data: Record<string, string>, type: 'bank' | 'mobile') {
  return Object.keys(data).filter(k => /^givingAccount_[a-z0-9-]+_type$/.test(k) && data[k] === type).map(k => {
    const prefix = k.slice(0, -4);
    return { prefix, title: data[`${prefix}title`] || '', text: data[`${prefix}text`] || '', image: data[`${prefix}image`] || '' };
  });
}