import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AppSidebar, { navItems } from './AppSidebar';
import { Bell, Search, Zap } from 'lucide-react';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [q, setQ] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className={`transition-all duration-300 ${collapsed ? 'md:ml-16' : 'md:ml-60'}`}>
        <header className="h-16 border-b border-border flex items-center gap-3 justify-between px-4 md:px-6 bg-background/80 backdrop-blur-md sticky top-0 z-40">
          <div className="md:hidden w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <form className="relative flex-1 max-w-sm" onSubmit={e => { e.preventDefault(); navigate(`/debtors?q=${encodeURIComponent(q)}`); }}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search debtors..."
              className="w-full bg-muted/60 border border-border rounded-full pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </form>
          <div className="flex items-center gap-2 md:gap-4">
            <button aria-label="Notifications" className="relative p-2 rounded-full hover:bg-muted transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background" />
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary/40 flex items-center justify-center text-primary-foreground text-sm font-bold">
              A
            </div>
          </div>
        </header>
        <main className="p-4 md:p-8 pb-24 md:pb-8 max-w-[1400px] mx-auto [&_table]:min-w-[640px] [&_td]:whitespace-nowrap [&_.glass-card:has(table)]:overflow-x-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-sidebar/95 backdrop-blur-md border-t border-sidebar-border grid grid-cols-6">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
          return (
            <NavLink key={to} to={to} className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${active ? 'text-primary' : 'text-sidebar-foreground'}`}>
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
