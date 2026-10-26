import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Facebook, Instagram, Menu, MessageCircle, Twitter, X, Youtube } from "lucide-react";
import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { aboutNavigation, governanceNavigation, churchNavigation, useChurchContent, useLang } from "@/data/church-content";
import { departmentDirectory } from '@/data/department-directory';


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
  const { byKind } = useChurchContent();
  const ministries = byKind("ministry");
  const departments = byKind("department");
  const brand = byKind("brand")[0]?.data;
  const live = byKind("live")[0]?.data;
  const links = churchNavigation(byKind("nav")).map((item) => ({ label: item.data.title, href: item.data.href || "/" }));
  const footer = byKind("footer")[0]?.data ?? {};
  const { lang, setLang, t } = useLang();
  const socials = [{ k: "facebook", I: Facebook }, { k: "youtube", I: Youtube }, { k: "instagram", I: Instagram }, { k: "x", I: Twitter }, { k: "whatsapp", I: MessageCircle }].filter(({ k }) => /^https:\/\//.test(footer[k] || ""));
  const ink = overlay ? "text-primary-foreground" : "text-foreground";
  const aboutLinks = aboutNavigation(byKind("nav"));
  const governanceLinks = governanceNavigation(byKind('nav'), byKind('governance'));
  const menuGroups = departmentDirectory(byKind('departmentcategory'), departments, ministries, t('Nyingine', 'Other')).map(group => ({ title: group.title, items: group.entries.map(item => ({ id: item.id, title: item.data.title, href: item.href })) }));

  return (<>
    <header className={`${floating ? "absolute inset-x-3 top-3 md:inset-x-6 md:top-6 bg-card text-card-foreground rounded-md" : overlay ? "absolute inset-x-0 top-0" : "relative bg-card border-b border-border"} z-30`}>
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
          {links.map((item) => item.href === "/about" ? <div key={item.label} className="relative group">
            <Link to="/about" className="flex items-center gap-1 opacity-85 hover:opacity-100 hover:text-accent transition-colors py-6" aria-haspopup="true">{item.label}<ChevronDown className="w-4 h-4" /></Link>
            <div className="absolute right-0 top-full invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
              <div className="w-[620px] max-w-[80vw] max-h-[65vh] overflow-y-auto bg-card text-card-foreground border border-border shadow-xl rounded-md p-5 grid grid-cols-2 gap-5">
                 {aboutLinks.map(entry => entry.data.href === '/team' ? <div key={entry.id}><Link to="/team" className="flex items-center gap-2 text-sm p-2 font-semibold hover:text-primary">{entry.data.title}<ChevronDown className="w-4 h-4" /></Link><div className="border-l border-border ml-2 pl-2">{governanceLinks.map(child => <Link key={child.id} to={child.data.href} className="block text-sm p-2 hover:bg-secondary hover:text-primary">{child.data.title}</Link>)}</div></div> : <Link key={entry.id} to={entry.data.href} className="block text-sm p-2 rounded-sm hover:bg-secondary hover:text-primary">{entry.data.title}</Link>)}
                 {menuGroups.map((group) => <div key={group.title}><p className="text-xs text-muted-foreground font-semibold mb-2">{group.title}</p>{group.items.map((entry) => <Link key={entry.id} to={entry.href} className="block text-sm p-2 rounded-sm hover:bg-secondary hover:text-primary">{entry.title}</Link>)}</div>)}
                <Link to="/departments" className="col-span-2 text-center text-sm text-primary p-2 border-t border-border hover:underline">{t('Idara zote', 'All departments')}</Link>
              </div>
            </div>
          </div> : <Link key={item.label} to={item.href} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">{item.label}</Link>)}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/live">{live?.isLive === "yes" && <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />}{live?.buttonLabel || t("Tazama Mubashara", "Watch Live")}</Link></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-current" aria-expanded={open} aria-label={open ? t("Funga menyu", "Close menu") : t("Fungua menyu", "Open menu")} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3 max-h-[70vh] overflow-y-auto" aria-label="Mobile navigation">
          {links.map((item) => <div key={item.label}><Link to={item.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">{item.label}</Link>{item.href === '/about' && <div className="pl-4 border-l border-border ml-3">{aboutLinks.map(entry => <Link key={entry.id} to={entry.data.href} onClick={() => setOpen(false)} className="block px-3 py-2 text-sm hover:bg-muted">{entry.data.title}</Link>)}{governanceLinks.length > 0 && <details><summary className="py-2 px-3 text-sm font-semibold cursor-pointer">{aboutLinks.find(e => e.data.href === '/team')?.data.title || t('Uongozi', 'Governance')}</summary>{governanceLinks.map(entry => <Link key={entry.id} to={entry.data.href} onClick={() => setOpen(false)} className="block px-5 py-2 text-sm hover:bg-muted">{entry.data.title}</Link>)}</details>}{menuGroups.map((group) => <details key={group.title}><summary className="py-2 px-3 text-sm font-semibold cursor-pointer">{group.title}</summary>{group.items.map((entry) => <Link key={entry.id} to={entry.href} onClick={() => setOpen(false)} className="block px-5 py-2 text-sm hover:bg-muted">{entry.title}</Link>)}</details>)}</div>}</div>)}
          <Button asChild className="w-full bg-accent text-accent-foreground mt-2"><Link to="/live" onClick={() => setOpen(false)}>{live?.buttonLabel || t("Tazama Mubashara", "Watch Live")}</Link></Button>
        </nav>
      )}
    </header>
    </>
  );
}
