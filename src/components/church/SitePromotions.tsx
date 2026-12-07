import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { safeLink, useChurchContent, useLang } from '@/data/church-content';
import { promotionSteps } from '@/lib/promotion-animation';

export default function SitePromotions() {
  const { pathname } = useLocation();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const promotions = byKind('promotion');
  const promotion = promotions[index % Math.max(1, promotions.length)];
  const privatePage = /^\/(admin|app|debtors|letters|payments|reports|settings|reset-password)(\/|$)/.test(pathname);
  const steps = promotionSteps(promotion?.data ?? {});
  const step = steps[cycle % steps.length];
  const sequence = JSON.stringify(steps);

  useEffect(() => { setCycle(0); }, [promotion?.id, sequence]);
  useEffect(() => {
    if (privatePage || loading || dismissed || paused || promotions.length < 2) return;
    const timer = window.setTimeout(() => setIndex(value => value + 1), 15_000);
    return () => window.clearTimeout(timer);
  }, [privatePage, loading, dismissed, paused, index, promotions.length]);
  useEffect(() => {
    if (privatePage || loading || dismissed || !promotion || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setCycle(value => value + 1), step.seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [privatePage, loading, dismissed, promotion?.id, paused, cycle, step.seconds, sequence]);

  useEffect(() => {
    if (!dismissed) return;
    const timer = window.setTimeout(() => {
      setIndex(value => value + 1);
      setDismissed(false);
    }, 60_000);
    return () => window.clearTimeout(timer);
  }, [dismissed]);

  if (privatePage || loading || dismissed || !promotion) return null;
  return <aside key={promotion.id} aria-label={t('Tangazo', 'Promotion')} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }} className={`ectf site-promotion ${expanded ? 'promotion-expanded w-[320px]' : 'promotion-compact w-[260px]'} fixed bottom-4 right-4 z-50 max-w-[calc(100vw-2rem)] max-h-[calc(100svh-2rem)] overflow-y-auto rounded-md border border-border bg-background`}>
    <div key={cycle} data-promotion-effect={step.effect} className={`promotion-effect promotion-effect-${step.effect} ${paused ? 'promotion-paused' : ''}`} style={{ animationDuration: `${step.seconds}s` }}>
    <div className="h-1 bg-accent" />
    <Button variant="ghost" size="icon" onClick={() => setExpanded(value => !value)} aria-label={expanded ? t('Punguza tangazo', 'Shrink promotion') : t('Panua tangazo', 'Enlarge promotion')} title={expanded ? t('Punguza tangazo', 'Shrink promotion') : t('Panua tangazo', 'Enlarge promotion')} aria-pressed={expanded} className="absolute top-3 right-12 h-8 w-8 bg-background/95">{expanded ? <Minimize2 /> : <Maximize2 />}</Button>
    <Button variant="ghost" size="icon" onClick={() => setDismissed(true)} aria-label={t('Funga tangazo', 'Close promotion')} title={t('Funga tangazo', 'Close promotion')} className="absolute top-3 right-3 h-8 w-8 bg-background/95"><X /></Button>
    {promotion.data.image ? <a href={safeLink(promotion.data.href)} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="block aspect-[16/10] overflow-hidden"><img src={promotion.data.image} alt="" className="block w-full h-full object-cover object-center bg-secondary" /></a> : <div className="px-5 pt-5"><span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/20 text-primary"><Sun className="w-7 h-7" /></span></div>}
    <div className="p-5 pt-4"><p className="text-xs text-muted-foreground uppercase">{promotion.data.eyebrow || t('Tangazo', 'Promotion')}</p><h2 className="text-xl font-semibold mt-2 pr-7 break-words">{promotion.data.title}</h2>{promotion.data.text && <p className="story-copy text-sm text-muted-foreground mt-2 break-words">{promotion.data.text}</p>}<Button asChild className="mt-4 w-full whitespace-normal h-auto min-h-10"><a href={safeLink(promotion.data.href)} target="_blank" rel="noopener noreferrer">{promotion.data.label || t('Maelezo zaidi', 'More details')}<ArrowUpRight /></a></Button></div>
    </div>
    {promotions.length > 1 && <div className="flex items-center justify-between px-5 pb-4 gap-3 border-t border-border pt-2">
      <Button variant="ghost" size="icon" title="Previous promotion" aria-label="Previous promotion" onClick={() => setIndex(value => (value - 1 + promotions.length) % promotions.length)}><ArrowLeft /></Button>
      <span className="text-xs text-muted-foreground tabular-nums">{index % promotions.length + 1} / {promotions.length}</span>
      <Button variant="ghost" size="icon" title="Next promotion" aria-label="Next promotion" onClick={() => setIndex(value => value + 1)}><ArrowRight /></Button>
    </div>}
  </aside>;
}