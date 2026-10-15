import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { safeLink, useChurchContent, useLang } from '@/data/church-content';

export default function SitePromotions() {
  const { pathname } = useLocation();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);
  const promotions = byKind('promotion');
  const promotion = promotions[index % Math.max(1, promotions.length)];
  const privatePage = /^\/(admin|app|debtors|letters|payments|reports|settings|reset-password)(\/|$)/.test(pathname);

  useEffect(() => {
    if (!dismissed) return;
    const timer = window.setTimeout(() => {
      setIndex(value => value + 1);
      setDismissed(false);
    }, 60_000);
    return () => window.clearTimeout(timer);
  }, [dismissed]);

  if (privatePage || loading || dismissed || !promotion) return null;
  return <aside key={promotion.id} aria-label={t('Tangazo', 'Promotion')} className={`ectf site-promotion fixed bottom-4 right-4 z-50 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-border bg-background ${promotion.data.animation === 'none' ? '' : 'promotion-enter'}`}>
    <div className="h-1 bg-accent" />
    <Button variant="ghost" size="icon" onClick={() => setDismissed(true)} aria-label={t('Funga tangazo', 'Close promotion')} title={t('Funga tangazo', 'Close promotion')} className="absolute top-3 right-3 h-8 w-8 bg-background/95"><X /></Button>
    {promotion.data.image ? <a href={safeLink(promotion.data.href)} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true"><img src={promotion.data.image} alt="" className="w-full max-h-44 object-contain bg-secondary" /></a> : <div className="px-5 pt-5"><span className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/20 text-primary ${promotion.data.animation === 'none' ? '' : 'promotion-sun'}`}><Sun className="w-7 h-7" /></span></div>}
    <div className="p-5 pt-4"><p className="text-xs text-muted-foreground uppercase">{promotion.data.eyebrow || t('Tangazo', 'Promotion')}</p><h2 className="text-xl font-semibold mt-2 pr-7 break-words">{promotion.data.title}</h2>{promotion.data.text && <p className="story-copy text-sm text-muted-foreground mt-2 break-words">{promotion.data.text}</p>}<Button asChild className="mt-4 w-full whitespace-normal h-auto min-h-10"><a href={safeLink(promotion.data.href)} target="_blank" rel="noopener noreferrer">{promotion.data.label || t('Maelezo zaidi', 'More details')}<ArrowUpRight /></a></Button></div>
  </aside>;
}