import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/data/church-content';

type ScrollRowProps = {
  children: ReactNode;
  label: string;
  className?: string;
  gap?: string;
  autoScroll?: boolean;
};

/** Horizontally scrollable row with no visible scrollbar: edge fades, arrow
 *  buttons and a progress track show that more items are reachable. */
export default function ScrollRow({ children, label, className = '', gap = 'gap-5', autoScroll = false }: ScrollRowProps) {
  const track = useRef<HTMLDivElement>(null);
  const interacting = useRef(false);
  const visible = useRef(false);
  const resumeAt = useRef(0);
  const [paused, setPaused] = useState(false);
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

  useEffect(() => {
    const el = track.current;
    if (!autoScroll || paused || !el) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; }, { threshold: 0.25 });
    observer.observe(el);
    const timer = window.setInterval(() => {
      if (media.matches || document.hidden || !visible.current || interacting.current || Date.now() < resumeAt.current) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 4) return;
      const card = el.querySelector('article');
      const step = (card?.getBoundingClientRect().width || el.clientWidth * 0.8) + 20;
      el.scrollTo({ left: el.scrollLeft >= max - 4 ? 0 : Math.min(max, el.scrollLeft + step), behavior: 'smooth' });
    }, 5000);
    return () => { window.clearInterval(timer); observer.disconnect(); };
  }, [autoScroll, paused]);

  const nudge = (direction: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    resumeAt.current = Date.now() + 10000;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.8, 240), behavior: reduce ? 'auto' : 'smooth' });
  };

  const scrollable = state.progress > 0 || state.right || state.ratio < 0.99;
  const masked = state.left || state.right;

  return (
    <div className="relative" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => { interacting.current = true; }} onMouseLeave={() => { interacting.current = false; }}
      onFocusCapture={() => { interacting.current = true; }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) interacting.current = false; }}
      onTouchStart={() => { resumeAt.current = Date.now() + 10000; }} onWheel={() => { resumeAt.current = Date.now() + 10000; }}>
      <div
        ref={track}
        tabIndex={0}
        className={`ecf-scroll snap-x snap-mandatory flex ${gap} overflow-x-auto items-stretch rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
        style={masked ? { maskImage: 'linear-gradient(90deg, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%)' } : undefined}
      >
        {children}
      </div>
      {scrollable && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 flex flex-col gap-2">
          <div className="relative h-1.5 w-full max-w-40 rounded-full overflow-hidden">
            <span className="absolute inset-0 rounded-full" style={{ background: 'currentColor', opacity: 0.18 }} />
            <span className="absolute inset-y-0 left-0 rounded-full" style={{ background: 'currentColor', opacity: 0.6, width: `${Math.max(state.ratio, 0.12) * 100}%`, transform: `translateX(${state.progress * ((1 - Math.max(state.ratio, 0.12)) / Math.max(state.ratio, 0.12)) * 100}%)` }} />
          </div>
          <span className="text-xs font-semibold">{state.right ? t('Sogeza kuona zaidi', 'Scroll to see more') : t('Umeona zote', 'You have seen them all')}</span>
          </div>
          <div className="flex shrink-0 gap-2">
            {autoScroll && <Button type="button" size="icon" variant="secondary" onClick={() => setPaused(value => !value)} aria-label={paused ? t('Endesha slaidi', 'Play slideshow') : t('Simamisha slaidi', 'Pause slideshow')} title={paused ? t('Endesha slaidi', 'Play slideshow') : t('Simamisha slaidi', 'Pause slideshow')} className="h-11 w-11 border border-current/25">{paused ? <Play /> : <Pause />}</Button>}
            <Button type="button" size="icon" disabled={!state.left} onClick={() => nudge(-1)} aria-label={t('Onyesha hapo awali', 'Show previous items')} title={t('Onyesha hapo awali', 'Show previous items')} className="h-11 w-11 bg-accent text-accent-foreground hover:bg-accent/90"><ArrowLeft /></Button>
            <Button type="button" size="icon" disabled={!state.right} onClick={() => nudge(1)} aria-label={t('Onyesha zaidi', 'Show more items')} title={t('Onyesha zaidi', 'Show more items')} className="h-11 w-11 bg-accent text-accent-foreground hover:bg-accent/90"><ArrowRight /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
