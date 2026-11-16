import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLang } from '@/data/church-content';

type ScrollRowProps = {
  children: ReactNode;
  label: string;
  className?: string;
  gap?: string;
};

/** Horizontally scrollable row with no visible scrollbar: edge fades, arrow
 *  buttons and a progress track show that more items are reachable. */
export default function ScrollRow({ children, label, className = '', gap = 'gap-5' }: ScrollRowProps) {
  const track = useRef<HTMLDivElement>(null);
  const { t } = useLang();
  const [state, setState] = useState({ left: false, right: false, progress: 0, ratio: 1 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({
      left: el.scrollLeft > 4,
      right: max > 4 && el.scrollLeft < max - 4,
      progress: max > 0 ? el.scrollLeft / max : 0,
      ratio: el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1,
    });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    el.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(el);
    const images = Array.from(el.querySelectorAll('img'));
    images.forEach((image) => image.addEventListener('load', measure));
    return () => {
      el.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      images.forEach((image) => image.removeEventListener('load', measure));
    };
  }, [measure]);

  const nudge = (direction: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 240), behavior: reduce ? 'auto' : 'smooth' });
  };

  const scrollable = state.progress > 0 || state.right || state.ratio < 0.99;
  const masked = state.left || state.right;

  return (
    <div className="relative" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        tabIndex={0}
        className={`ecf-scroll snap-x snap-mandatory flex ${gap} overflow-x-auto items-stretch rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
        style={masked ? { maskImage: 'linear-gradient(90deg, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%)' } : undefined}
      >
        {children}
      </div>
      {state.left && <button type="button" onClick={() => nudge(-1)} aria-label={t('Onyesha hapo awali', 'Show previous items')} className="absolute left-1 top-1/2 -translate-y-1/2 grid place-items-center h-10 w-10 rounded-full bg-card text-card-foreground shadow-md border border-border hover:bg-secondary"><ArrowLeft className="w-5 h-5" /></button>}
      {state.right && <button type="button" onClick={() => nudge(1)} aria-label={t('Onyesha zaidi', 'Show more items')} className="absolute right-1 top-1/2 -translate-y-1/2 grid place-items-center h-10 w-10 rounded-full bg-card text-card-foreground shadow-md border border-border hover:bg-secondary"><ArrowRight className="w-5 h-5" /></button>}
      {scrollable && (
        <div className="mt-4 flex items-center gap-3">
          <div className="relative h-1 flex-1 max-w-40 rounded-full overflow-hidden">
            <span className="absolute inset-0 rounded-full" style={{ background: 'currentColor', opacity: 0.18 }} />
            <span className="absolute inset-y-0 left-0 rounded-full" style={{ background: 'currentColor', opacity: 0.6, width: `${Math.max(state.ratio, 0.12) * 100}%`, transform: `translateX(${state.progress * ((1 - Math.max(state.ratio, 0.12)) / Math.max(state.ratio, 0.12)) * 100}%)` }} />
          </div>
          <span className="text-xs opacity-70">{state.right ? t('Sogeza kuona zaidi', 'Scroll to see more') : t('Umeona zote', 'You have seen them all')}</span>
        </div>
      )}
    </div>
  );
}
