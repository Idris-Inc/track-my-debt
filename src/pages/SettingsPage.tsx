import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, TeamMember } from '@/data/store';

const input = 'mt-1 w-full bg-muted rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary';

export default function SettingsPage() {
  const { settings, updateSettings, team, addMember, removeMember } = useStore();
  const [s, setS] = useState(settings);
  const [m, setM] = useState({ name: '', email: '', role: 'collector' as TeamMember['role'] });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Organisation details and team roles</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form className="glass-card p-5 space-y-3" onSubmit={e => { e.preventDefault(); updateSettings(s); toast.success('Settings saved'); }}>
          <h3 className="text-sm font-semibold text-foreground">Organisation (used on letters)</h3>
          {(['company', 'address', 'phone', 'email', 'signatory'] as const).map(k => (
            <label key={k} className="block"><span className="text-xs text-muted-foreground capitalize">{k}</span>
              <input className={input} value={s[k]} onChange={e => setS({ ...s, [k]: e.target.value })} /></label>
          ))}
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Save</button>
        </form>
        <div className="glass-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Team & Roles</h3>
          <div className="space-y-2">
            {team.map(t => (
              <div key={t.id} className="flex items-center justify-between bg-muted/40 rounded-lg px-3 py-2">
                <div><p className="text-sm text-foreground">{t.name}</p><p className="text-xs text-muted-foreground">{t.email}</p></div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-1 rounded-full bg-primary/20 text-primary capitalize">{t.role}</span>
                  <button onClick={() => removeMember(t.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <form className="grid grid-cols-1 sm:grid-cols-4 gap-2" onSubmit={e => { e.preventDefault(); if (!m.name || !m.email) return; addMember(m); setM({ name: '', email: '', role: 'collector' }); }}>
            <input className={input} placeholder="Name" value={m.name} onChange={e => setM({ ...m, name: e.target.value })} />
            <input className={input} placeholder="Email" value={m.email} onChange={e => setM({ ...m, email: e.target.value })} />
            <select className={input} value={m.role} onChange={e => setM({ ...m, role: e.target.value as TeamMember['role'] })}>
              <option value="collector">Collector</option><option value="supervisor">Supervisor</option><option value="admin">Admin</option>
            </select>
            <button className="mt-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Add</button>
          </form>
        </div>
      </div>
    </div>
  );
}
