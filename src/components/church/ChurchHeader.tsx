import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Facebook, Instagram, Menu, MessageCircle, Twitter, X, Youtube } from "lucide-react";
import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { navigationChildren, churchNavigation, useChurchContent, useLang } from "@/data/church-content";
import MinistryMenuGroups from './MinistryMenuGroups';
import SiteMenuLinks, { SiteMenuLink } from './SiteMenuLinks';


type ChurchHeaderProps = { overlay?: boolean; floating?: boolean };

export default function ChurchHeader({ overlay = false, floating = false }: ChurchHeaderProps) {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.getElementById('root');
    const inner = pathname !== '/' && pathname !== '/admin' && !['/app', '/debtors', '/letters', '/payments', '/reports', '/settings'].some(path => pathname.startsWith(path));
    root?.classList.toggle('resource-page', inner);
    return () => root?.classList.remove('resource-page');
  }, [pathname]);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(112);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measure = () => setHeaderHeight(header.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const { byKind } = useChurchContent();
  const brand = byKind("brand")[0]?.data;
  const live = byKind("live")[0]?.data;
  const navItems = byKind("nav");
  const offices = byKind("governance");
  const links = churchNavigation(navItems);
  const footer = byKind("footer")[0]?.data ?? {};
  const { lang, setLang, t } = useLang();
  const socials = [{ k: "facebook", I: Facebook }, { k: "youtube", I: Youtube }, { k: "instagram", I: Instagram }, { k: "x", I: Twitter }, { k: "whatsapp", I: MessageCircle }].filter(({ k }) => /^https:\/\//.test(footer[k] || ""));
  const ink = "text-foreground";

  return (<>
    {!floating && !overlay && <div aria-hidden="true" style={{ height: headerHeight }} />}
    <header ref={headerRef} className={`church-fixed-header ${floating ? "top-3 md:top-6 bg-card text-card-foreground rounded-md" : "top-0 bg-card text-card-foreground border-b border-border"} ${open ? 'z-[60]' : 'z-40'}`}>
      <div className={`max-w-7xl mx-auto px-4 md:px-6 pt-2 flex items-center justify-end gap-1 text-xs ${floating ? "text-foreground" : ink}`}>
        {socials.map(({ k, I }) => <a key={k} href={footer[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className="w-7 h-7 grid place-items-center rounded-full opacity-75 hover:opacity-100 hover:text-accent"><I className="w-3.5 h-3.5" /></a>)}
        <div className="ml-2 flex border border-current/30 rounded-full overflow-hidden" role="group" aria-label={t("Lugha", "Language")}>
          {(["sw", "en"] as const).map((code) => <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)} className={`px-2.5 py-0.5 font-semibold ${lang === code ? "bg-accent text-accent-foreground" : "opacity-75 hover:opacity-100"}`}>{code === "sw" ? "SW" : "EN"}</button>)}
        </div>
      </div>
      <div className={`max-w-7xl mx-auto px-4 md:px-6 min-h-16 flex items-center justify-between gap-3 ${floating ? "text-foreground" : ink}`}>
        <Link to="/" className="flex items-center gap-3" aria-label="ECF home">
          {brand?.logoImage ? <img src={brand.logoImage} alt="ECF logo" className="w-11 h-11 shrink-0 object-contain" /> : <span className="w-10 h-10 shrink-0 border border-current/40 grid place-items-center font-bold text-sm">ECF</span>}
          <span className="leading-tight max-w-[240px]">
            <span className="block text-sm md:text-base font-bold">{brand?.title || "East-Coastal Tanzania Field"}</span>
            <span className="block text-[10px] opacity-75">{brand?.subtitle || "Seventh-day Adventist Church"}</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold" aria-label="Primary navigation">
          {links.map(item => {
            const children = navigationChildren(item, navItems, offices);
            const directory = item.data.href === '/departments';
            return children.length || directory ? <div key={item.id} className="relative group">
              <div className="flex items-center gap-1 py-6"><SiteMenuLink item={item} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors" /><ChevronDown className="w-4 h-4" /></div>
              <div className="absolute right-0 top-full invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
                <div className={`${directory ? 'w-[620px] grid grid-cols-2' : 'w-[360px]'} max-w-[80vw] max-h-[65vh] overflow-y-auto bg-card text-card-foreground border border-border shadow-xl rounded-md p-5 gap-5`}>
                  {directory && <MinistryMenuGroups />}
                  <SiteMenuLinks entries={children} items={navItems} offices={offices} />
                </div>
              </div>
            </div> : <SiteMenuLink key={item.id} item={item} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors" />;
          })}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/live">{live?.isLive === "yes" && <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />}{live?.buttonLabel || t("Tazama Mubashara", "Watch Live")}</Link></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-current" aria-expanded={open} aria-label={open ? t("Funga menyu", "Close menu") : t("Fungua menyu", "Open menu")} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3 max-h-[70vh] overflow-y-auto" aria-label="Mobile navigation">
          {links.map(item => {
            const children = navigationChildren(item, navItems, offices);
            return <div key={item.id}><SiteMenuLink item={item} onNavigate={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold" />
              {(children.length > 0 || item.data.href === '/departments') && <div className="pl-4 border-l border-border ml-3">
                {item.data.href === '/departments' && <MinistryMenuGroups mobile onNavigate={() => setOpen(false)} />}
                <SiteMenuLinks entries={children} items={navItems} offices={offices} onNavigate={() => setOpen(false)} />
              </div>}
            </div>;
          })}
          <Button asChild className="w-full bg-accent text-accent-foreground mt-2"><Link to="/live" onClick={() => setOpen(false)}>{live?.buttonLabel || t("Tazama Mubashara", "Watch Live")}</Link></Button>
        </nav>
      )}
    </header>
    </>
  );
}
