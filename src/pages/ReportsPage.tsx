import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Download } from 'lucide-react';
import { useStore } from '@/data/store';
import { formatCurrency } from '@/data/debtors';

const statusColors: Record<string, string> = {
  unreached: 'hsl(var(--muted-foreground))', contacted: 'hsl(var(--info))', negotiated: 'hsl(var(--warning))',
  paying: 'hsl(var(--success))', defaulted: 'hsl(var(--destructive))',
};

export default function ReportsPage() {
  const { debtors, payments } = useStore();
  const outstanding = debtors.reduce((s, d) => s + d.balance, 0);
  const recovered = payments.reduce((s, p) => s + p.amount, 0);
  const rate = outstanding + recovered ? (recovered / (outstanding + recovered)) * 100 : 0;

  const byStatus = Object.keys(statusColors).map(s => ({ name: s, value: debtors.filter(d => d.status === s).length })).filter(x => x.value);
  const reasons = Object.entries(debtors.reduce<Record<string, number>>((a, d) => ({ ...a, [d.reason]: (a[d.reason] || 0) + d.balance }), {})).map(([name, value]) => ({ name, value }));
  const monthly = Object.entries(payments.reduce<Record<string, number>>((a, p) => ({ ...a, [p.date.slice(0, 7)]: (a[p.date.slice(0, 7)] || 0) + p.amount }), {})).sort().map(([name, value]) => ({ name, value }));

  const exportCsv = () => {
    const rows = [['Ref', 'Name', 'Contact', 'Balance', 'Reason', 'Status', 'Last Contact'], ...debtors.map(d => [d.refNumber, d.name, d.contact, d.balance, d.reason, d.status, d.lastContact ?? ''])];
    const blob = new Blob([rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'llekta-report.csv'; a.click();
  };

  const tip = { contentStyle: { background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 } };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground text-sm mt-1">Recovery performance insights</p>
        </div>
        <button onClick={exportCsv} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"><Download className="w-4 h-4" /> Export CSV</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[['Outstanding', formatCurrency(outstanding), 'text-destructive'], ['Recovered', formatCurrency(recovered), 'text-success'], ['Recovery Rate', `${rate.toFixed(1)}%`, 'text-warning']].map(([l, v, c]) => (
          <div key={l} className="glass-card p-5"><p className="text-xs text-muted-foreground">{l}</p><p className={`text-2xl font-bold mt-1 ${c}`}>{v}</p></div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Cases by Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} label={e => e.name}>
              {byStatus.map(s => <Cell key={s.name} fill={statusColors[s.name]} />)}
            </Pie><Tooltip {...tip} /></PieChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Outstanding by Reason</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={reasons}><XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} /><YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={v => `${(v / 1e6).toFixed(1)}M`} />
              <Tooltip {...tip} formatter={(v: number) => formatCurrency(v)} /><Bar dataKey="value" fill="hsl(var(--warning))" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Collections</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly}><XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} /><YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip {...tip} formatter={(v: number) => formatCurrency(v)} /><Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
