import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import adventistLogo from '@/assets/sda-official.svg.asset.json';

const privatePaths = ['/admin', '/app', '/debtors', '/letters', '/payments', '/reports', '/settings', '/reset-password'];

export default function AdventistIdentityRail() {
  const { pathname } = useLocation();
  const rail = useRef<HTMLElement>(null);
  const visible = !privatePaths.some(path => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    if (!visible) return;
    const root = document.getElementById('root');
    root?.classList.add('church-identity-layout');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const opacity = reducedMotion.matches ? 1 : Math.max(0.28, 1 - window.scrollY / 1400);
      rail.current?.style.setProperty('--identity-opacity', String(opacity));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    reducedMotion.addEventListener('change', update);
    return () => {
      root?.classList.remove('church-identity-layout');
      window.removeEventListener('scroll', onScroll);
      reducedMotion.removeEventListener('change', update);
      cancelAnimationFrame(frame);
    };
  }, [visible, pathname]);

  if (!visible) return null;
  return <aside ref={rail} className="adventist-identity-rail" aria-label="Seventh-day Adventist Church">
    <img src={adventistLogo.url} alt="" onError={event => { event.currentTarget.hidden = true; }} className="adventist-identity-logo" />
  </aside>;
}