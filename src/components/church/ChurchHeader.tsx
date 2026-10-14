import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChurchContent } from "@/data/church-content";


type ChurchHeaderProps = { overlay?: boolean; floating?: boolean };

export default function ChurchHeader({ overlay = false, floating = false }: ChurchHeaderProps) {
  const [open, setOpen] = useState(false);
  const { byKind } = useChurchContent();
  const ministries = byKind("ministry");
  const brand = byKind("brand")[0]?.data;
  const live = byKind("live")[0]?.data;
  const links = byKind("nav").map((item) => ({ label: item.data.title, href: item.data.href || "/" }));
  const ink = overlay ? "text-primary-foreground" : "text-foreground";

  return (
    <header className={`${floating ? "absolute inset-x-3 top-3 md:inset-x-6 md:top-6 bg-card text-card-foreground rounded-md" : overlay ? "absolute inset-x-0 top-0" : "relative bg-card border-b border-border"} z-30`}>
      <div className={`max-w-7xl mx-auto px-4 md:px-6 min-h-20 flex items-center justify-between gap-3 ${floating ? "text-foreground" : ink}`}>
        <Link to="/" className="flex items-center gap-3" aria-label="ECF home">
          {brand?.logoImage ? <img src={brand.logoImage} alt="ECF logo" className="w-11 h-11 shrink-0 object-contain" /> : <span className="w-10 h-10 shrink-0 border border-current/40 grid place-items-center font-bold text-sm">ECF</span>}
          <span className="leading-tight max-w-[240px]">
            <span className="block text-sm md:text-base font-bold">{brand?.title || "East-Coastal Tanzania Field"}</span>
            <span className="block text-[10px] opacity-75">{brand?.subtitle || "Seventh-day Adventist Church"}</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold" aria-label="Primary navigation">
          {links.map((item) => item.href === "/ministries" ? <div key={item.label} className="relative group">
            <Link to="/ministries" className="flex items-center gap-1 opacity-85 hover:opacity-100 hover:text-accent transition-colors py-6" aria-haspopup="true">{item.label}<ChevronDown className="w-4 h-4" /></Link>
            <div className="absolute left-1/2 -translate-x-1/2 top-full invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
              <div className="w-[520px] bg-card text-card-foreground border border-border shadow-xl rounded-md p-3 grid grid-cols-2 gap-1">
                {ministries.map((m) => <Link key={m.id} to={`/ministries/${m.id}`} className="flex items-center gap-3 p-2 rounded-sm hover:bg-secondary"><img src={m.data.image} alt="" className="w-12 h-10 object-cover rounded-sm shrink-0" /><span><span className="block text-sm font-semibold">{m.data.title}</span><span className="block text-xs text-muted-foreground font-normal line-clamp-1">{m.data.text}</span></span></Link>)}
                <Link to="/ministries" className="col-span-2 text-center text-sm text-primary p-2 hover:underline">All {item.label.toLowerCase()}</Link>
              </div>
            </div>
          </div> : <Link key={item.label} to={item.href} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">{item.label}</Link>)}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/live">{live?.isLive === "yes" && <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />}{live?.buttonLabel || "Watch Live"}</Link></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-current" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3 max-h-[70vh] overflow-y-auto" aria-label="Mobile navigation">
          {links.map((item) => <Link key={item.label} to={item.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">{item.label}</Link>)}
          {ministries.map((item) => <Link key={item.id} to={`/ministries/${item.id}`} onClick={() => setOpen(false)} className="block pl-7 pr-3 py-2 text-sm hover:bg-muted">{item.data.title}</Link>)}
          <Button asChild className="w-full bg-accent text-accent-foreground mt-2"><Link to="/live" onClick={() => setOpen(false)}>{live?.buttonLabel || "Watch Live"}</Link></Button>
        </nav>
      )}
    </header>
  );
}
