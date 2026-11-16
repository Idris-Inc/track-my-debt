import { Facebook, Instagram, Youtube, Twitter, MessageCircle, Linkedin, Send, Music2, Globe } from 'lucide-react';
import { socialLinksFor } from '@/data/flexible-content';
const icons = { facebook: Facebook, instagram: Instagram, youtube: Youtube, x: Twitter, whatsapp: MessageCircle, linkedin: Linkedin, telegram: Send, tiktok: Music2, website: Globe };
export default function SocialLinks({ data, compact = false }: { data: Record<string, string>; compact?: boolean }) {
  return <div className="flex flex-wrap justify-end gap-1">{socialLinksFor(data).map((r, i) => {
    const Icon = icons[r.icon as keyof typeof icons] || Globe;
    return <a key={`${r.href}-${i}`} href={r.href} target="_blank" rel="noopener noreferrer" title={r.label} aria-label={r.label} onClick={e => e.stopPropagation()} className={`${compact ? 'w-7 h-7' : 'w-9 h-9 border border-current/30'} shrink-0 grid place-items-center rounded-full hover:text-accent`}><Icon className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} /></a>;
  })}</div>;
}