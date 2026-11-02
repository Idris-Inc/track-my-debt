import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SiteMenuLink } from './SiteMenuLinks';
import { churchNavigation, useChurchContent, useLang, safeLink } from '@/data/church-content';

function visitorId() {
  let id = localStorage.getItem('ecf-visitor');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('ecf-visitor', id); }
  return id;
}

export default function SiteFooter() {
  const { pathname } = useLocation();
  const { byKind } = useChurchContent();
  const footer = byKind('footer')[0]?.data ?? {};
  const nav = churchNavigation(byKind('nav'));
  const partners = byKind('partner');
  const usefulLinks = byKind('footerlink');
  const { t } = useLang();
  useEffect(() => {
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer.slice(0, 500) : null;
    supabase.from('page_views').insert({ path: pathname.slice(0, 300), referrer: ref, visitor_id: visitorId(), device: window.innerWidth < 768 ? 'mobile' : 'desktop' }).then(() => {});
  }, [pathname]);
  const socials = [{ k: 'facebook', I: Facebook }, { k: 'youtube', I: Youtube }, { k: 'instagram', I: Instagram }].filter(({ k }) => /^https:\/\//.test(footer[k] || ''));
  const strip = [...partners, ...partners];
  return <>
  {partners.length > 0 && <section aria-label={t('Washirika na kampeni', 'Partners and initiatives')} className="py-8 overflow-hidden">
    <div className="marquee flex w-max gap-12">{strip.map((p, i) => { const inner = p.data.image ? <img src={p.data.image} alt={p.data.title} className="h-16 w-auto max-w-[180px] object-contain" /> : <span className="font-semibold text-primary whitespace-nowrap">{p.data.title}</span>; return <div key={`${p.id}-${i}`} aria-hidden={i >= partners.length} className="h-20 min-w-[180px] px-4 grid place-items-center">{p.data.href ? <a href={safeLink(p.data.href)} target="_blank" rel="noopener noreferrer" tabIndex={i >= partners.length ? -1 : 0}>{inner}</a> : inner}</div>; })}</div>
  </section>}
  <footer className="section-anchor bg-ocean text-primary-foreground">
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-14 grid md:grid-cols-2 lg:grid-cols-4 gap-10">
      <div><p className="text-2xl font-semibold">{footer.title}</p><p className="text-sm opacity-80 mt-3">{footer.subtitle}</p><p className="story-copy mt-5 text-sm opacity-80">{footer.text}</p>
        {socials.length > 0 && <div className="flex gap-2 mt-5">{socials.map(({ k, I }) => <a key={k} href={footer[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className="w-9 h-9 rounded-full border border-primary-foreground/20 grid place-items-center hover:bg-primary-foreground/10"><I className="w-4 h-4" /></a>)}</div>}</div>
      <div><h2 className="font-semibold mb-4">{t('Gundua', 'Explore')}</h2><div className="grid grid-cols-2 gap-3 text-sm">{nav.map((item) => <SiteMenuLink key={item.id} item={item} className="hover:underline break-words" />)}<Link to="/live" className="hover:underline">{t('Tazama mubashara', 'Watch live')}</Link><a href="/#prayer" className="hover:underline">{t('Maombi', 'Prayer')}</a></div></div>{usefulLinks.length > 0 && <div><h2 className="font-semibold mb-4">{t('Viungo vingine muhimu', 'Other useful links')}</h2><div className="space-y-1 text-sm">{usefulLinks.map(item => <a key={item.id} href={safeLink(item.data.href)} target={item.data.href.startsWith("https://") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-center gap-3 py-3 border-b border-primary-foreground/20 hover:text-accent min-w-0">{item.data.image && <img src={item.data.image} alt="" className="h-10 w-14 shrink-0 object-contain" />}<span className="flex-1 break-words group-hover:underline">{item.data.title}</span><ArrowUpRight className="w-4 h-4 shrink-0 opacity-60" /></a>)}</div></div>}
      <div><h2 className="font-semibold mb-4">{t('Wasiliana nasi', 'Contact us')}</h2><div className="space-y-3 text-sm opacity-80">
        {footer.address && <p className="flex gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5" />{footer.address}</p>}
        {footer.phone && <p className="flex gap-2"><Phone className="w-4 h-4 shrink-0 mt-0.5" />{footer.phone}</p>}
        {footer.email && <p className="flex gap-2"><Mail className="w-4 h-4 shrink-0 mt-0.5" />{footer.email}</p>}
        <Link to="/churches" className="text-accent hover:underline block">{t('Tafuta kanisa karibu nawe', 'Find a church near you')}</Link></div></div>
    </div>
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-6 border-t border-primary-foreground/20 flex flex-wrap justify-between gap-4 text-xs opacity-80"><p>© {new Date().getFullYear()} {footer.title}</p><div className="flex flex-wrap gap-5"><Link to="/contacts" className="hover:text-accent">{t("Mawasiliano", "Contacts")}</Link><Link to="/privacy-policy" className="hover:text-accent">{t("Sera ya faragha", "Privacy policy")}</Link><Link to="/cookies" className="hover:text-accent">{t("Vidakuzi", "Cookies")}</Link><Link to="/admin" className="hover:text-accent">{t('Msimamizi wa tovuti', 'Website admin')}</Link><Link to="/admin" className="hover:text-accent">{t('Lango la watumishi', 'Staff portal')}</Link></div></div>
  </footer></>;
}
