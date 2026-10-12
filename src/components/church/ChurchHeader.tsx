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

type ChurchHeaderProps = { overlay?: boolean; floating?: boolean };

export default function ChurchHeader({ overlay = false, floating = false }: ChurchHeaderProps) {
  const [open, setOpen] = useState(false);
  const ink = overlay ? "text-primary-foreground" : "text-foreground";

  return (
    <header className={`${floating ? "absolute inset-x-3 top-3 md:inset-x-6 md:top-6 bg-card text-card-foreground rounded-md" : overlay ? "absolute inset-x-0 top-0" : "relative bg-card border-b border-border"} z-30`}>
      <div className={`max-w-7xl mx-auto px-4 md:px-6 min-h-20 flex items-center justify-between gap-3 ${floating ? "text-foreground" : ink}`}>
        <Link to="/" className="flex items-center gap-3" aria-label="ECF home">
          <span className="w-10 h-10 shrink-0 border border-current/40 grid place-items-center font-bold text-sm">ECF</span>
          <span className="leading-tight max-w-[240px]">
            <span className="block text-sm md:text-base font-bold">East-Coastal Tanzania Field</span>
            <span className="block text-[10px] opacity-75">Seventh-day Adventist Church</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold" aria-label="Primary navigation">
          {links.map((item) => <Link key={item.label} to={item.href} className="opacity-85 hover:opacity-100 hover:text-accent transition-colors">{item.label}</Link>)}
          <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="/#watch">Watch Live</a></Button>
        </nav>
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0 text-current" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="lg:hidden mx-4 mb-4 bg-card text-card-foreground border border-border shadow-xl p-3" aria-label="Mobile navigation">
          {links.map((item) => <Link key={item.label} to={item.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-semibold">{item.label}</Link>)}
          <Button asChild className="w-full bg-accent text-accent-foreground"><a href="/#watch" onClick={() => setOpen(false)}>Watch Live</a></Button>
        </nav>
      )}
    </header>
  );
}