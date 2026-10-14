import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChurchContent } from "@/data/church-content";

const links = [
  { label: "About", href: "/about" },
  { label: "Team", href: "/team" },
  { label: "News", href: "/news" },
  { label: "Events", href: "/#events" },
  { label: "Churches", href: "/churches" },
  { label: "Give", href: "/#give" },
];

type ChurchHeaderProps = { overlay?: boolean; floating?: boolean };

export default function ChurchHeader({ overlay = false, floating = false }: ChurchHeaderProps) {
  const [open, setOpen] = useState(false);
  const { byKind } = useChurchContent();
  const ministries = byKind("ministry");
  const brand = byKind("brand")[0]?.data;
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
          <Link to="/about" className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">About</Link>
          <div className="relative group">
            <Link to="/ministries" className="flex items-center gap-1 opacity-85 hover:opacity-100 hover:text-accent transition-colors py-6" aria-haspopup="true">Ministries<ChevronDown className="w-4 h-4" /></Link>
            <div className="absolute left-1/2 -translate-x-1/2 top-full pt-0 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
              <div className="w-[520px] bg-card text-card-foreground border border-border shadow-xl rounded-md p-3 grid grid-cols-2 gap-1">
                {ministries.map((item) => <Link key={item.id} to={`/ministries/${item.id}`} className="flex items-center gap-3 p-2 rounded-sm hover:bg-secondary"><img src={item.data.image} alt="" className="w-12 h-10 object-cover rounded-sm shrink-0" /><span><span className="block text-sm font-semibold">{item.data.title}</span><span className="block text-xs text-muted-foreground font-normal line-clamp-1">{item.data.text}</span></span></Link>)}
                <Link to="/ministries" className="col-span-2 text-center text-sm text-primary p-2 hover:underline">All ministries</Link>
              </div>
            </div>
          </div>
          {links.slice(1).map((item) => <Link key={item.label} to={item.href} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">{item.label}</Link>)}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="/#watch">Watch Live</a></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-current" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3 max-h-[70vh] overflow-y-auto" aria-label="Mobile navigation">
          {links.map((item) => <Link key={item.label} to={item.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">{item.label}</Link>)}
          <Link to="/ministries" onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">Ministries</Link>
          {ministries.map((item) => <Link key={item.id} to={`/ministries/${item.id}`} onClick={() => setOpen(false)} className="block pl-7 pr-3 py-2 text-sm hover:bg-muted">{item.data.title}</Link>)}
          <Button asChild className="w-full bg-accent text-accent-foreground mt-2"><a href="/#watch" onClick={() => setOpen(false)}>Watch Live</a></Button>
        </nav>
      )}
    </header>
  );
}
