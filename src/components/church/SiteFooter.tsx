import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useChurchContent } from '@/data/church-content';

function visitorId() {
  let id = localStorage.getItem('ecf-visitor');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('ecf-visitor', id); }
  return id;
}

export default function SiteFooter() {
  const { pathname } = useLocation();
  const { byKind } = useChurchContent();
  const footer = byKind('footer')[0]?.data ?? {};
  const nav = byKind('nav');
  useEffect(() => {
    const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer.slice(0, 500) : null;
    supabase.from('page_views').insert({ path: pathname.slice(0, 300), referrer: ref, visitor_id: visitorId(), device: window.innerWidth < 768 ? 'mobile' : 'desktop' }).then(() => {});
  }, [pathname]);
  const socials = [{ k: 'facebook', I: Facebook }, { k: 'youtube', I: Youtube }, { k: 'instagram', I: Instagram }].filter(({ k }) => /^https:\/\//.test(footer[k] || ''));
  return <footer id="churches" className="section-anchor bg-background border-t border-border">
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-14 grid md:grid-cols-2 lg:grid-cols-3 gap-10">
      <div><p className="text-2xl font-semibold">{footer.title}</p><p className="text-sm text-muted-foreground mt-3">{footer.subtitle}</p><p className="story-copy mt-5 text-sm text-muted-foreground">{footer.text}</p>
        {socials.length > 0 && <div className="flex gap-2 mt-5">{socials.map(({ k, I }) => <a key={k} href={footer[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className="w-9 h-9 rounded-full border border-border grid place-items-center hover:bg-secondary"><I className="w-4 h-4" /></a>)}</div>}</div>
      <div><h2 className="font-semibold mb-4">Explore</h2><div className="grid grid-cols-2 gap-3 text-sm">{nav.map((item) => <Link key={item.id} to={item.data.href} className="hover:underline">{item.data.title}</Link>)}<Link to="/live" className="hover:underline">Watch live</Link><a href="/#prayer" className="hover:underline">Prayer</a></div></div>
      <div><h2 className="font-semibold mb-4">Contact us</h2><div className="space-y-3 text-sm text-muted-foreground">
        {footer.address && <p className="flex gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5" />{footer.address}</p>}
        {footer.phone && <p className="flex gap-2"><Phone className="w-4 h-4 shrink-0 mt-0.5" />{footer.phone}</p>}
        {footer.email && <p className="flex gap-2"><Mail className="w-4 h-4 shrink-0 mt-0.5" />{footer.email}</p>}
        <Link to="/churches" className="text-primary hover:underline block">Find a church near you</Link></div></div>
    </div>
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-6 border-t border-border flex flex-wrap justify-between gap-4 text-xs text-muted-foreground"><p>© {new Date().getFullYear()} {footer.title}</p><div className="flex gap-5"><Link to="/admin" className="hover:text-primary">Website admin</Link><Link to="/app" className="hover:text-primary">Staff portal</Link></div></div>
  </footer>;
}
