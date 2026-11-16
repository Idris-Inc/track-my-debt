import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Wait for asynchronously loaded page content before following section links. */
export default function HashNavigation() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    let frame = 0;
    let observer: MutationObserver | undefined;
    const scroll = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      observer?.disconnect();
      frame = requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
      return true;
    };
    if (!scroll()) {
      observer = new MutationObserver(scroll);
      observer.observe(document.body, { childList: true, subtree: true });
    }
    const timeout = window.setTimeout(() => observer?.disconnect(), 10000);
    return () => { observer?.disconnect(); cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [pathname, hash, key]);
  return null;
}