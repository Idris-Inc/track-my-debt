import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { label: "About", href: "/about" },
  { label: "Ministries", href: "/#ministries" },
  { label: "News", href: "/news" },
  { label: "Events", href: "/#events" },
  { label: "Churches", href: "/#churches" },
  { label: "Give", href: "/#give" },
];

type ChurchHeaderProps = { overlay?: boolean };

export default function ChurchHeader({ overlay = false }: ChurchHeaderProps) {
  const [open, setOpen] = useState(false);
  const ink = overlay ? "text-primary-foreground" : "text-foreground";

  return (
    <header className={`${overlay ? "absolute" : "relative bg-card border-b border-border"} inset-x-0 top-0 z-30`}>
      <div className={`max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between ${ink}`}>
        <Link to="/" className="flex items-center gap-3" aria-label="ECF home">
          <span className="w-10 h-10 border border-current/40 grid place-items-center font-bold text-lg">ECF</span>
          <span className="leading-tight">
            <span className="block text-sm md:text-base font-bold">East-Coastal Tanzania Field</span>
            <span className="block text-[10px] uppercase tracking-[0.18em] opacity-75">Seventh-day Adventist Church</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold" aria-label="Primary navigation">
          {links.map((item) => <Link key={item.label} to={item.href} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">{item.label}</Link>)}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="/#watch">Watch Live</a></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden text-current hover:bg-current/10" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3" aria-label="Mobile navigation">
          {links.map((item) => <Link key={item.label} to={item.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">{item.label}</Link>)}
        </nav>
      )}
    </header>
  );
}