import { useState } from 'react';
import { toast } from 'sonner';
import { useStore, today, Payment } from '@/data/store';
import { formatCurrency } from '@/data/debtors';

const input = 'mt-1 w-full bg-muted rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary';

export default function PaymentsPage() {
  const { debtors, payments, addPayment } = useStore();
  const [form, setForm] = useState({ debtorId: debtors[0]?.id ?? '', amount: '', date: today(), method: 'mobile money' as Payment['method'], reference: '' });
  const total = payments.reduce((s, p) => s + p.amount, 0);
  const name = (id: string) => debtors.find(d => d.id === id)?.name ?? 'Unknown';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.debtorId || !amount || amount <= 0) return toast.error('Enter a valid debtor and amount');
    addPayment({ ...form, amount });
    toast.success('Payment recorded');
    setForm(f => ({ ...f, amount: '', reference: '' }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Payments</h1>
        <p className="text-muted-foreground text-sm mt-1">{payments.length} payments · {formatCurrency(total)} recovered</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={submit} className="glass-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Record Payment</h3>
          <label className="block"><span className="text-xs text-muted-foreground">Debtor</span>
            <select className={input} value={form.debtorId} onChange={e => setForm({ ...form, debtorId: e.target.value })}>
              {debtors.map(d => <option key={d.id} value={d.id}>{d.name} ({formatCurrency(d.balance)})</option>)}
            </select></label>
          <label className="block"><span className="text-xs text-muted-foreground">Amount (TZS)</span>
            <input type="number" min="1" className={input} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></label>
          <label className="block"><span className="text-xs text-muted-foreground">Date</span>
            <input type="date" className={input} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
          <label className="block"><span className="text-xs text-muted-foreground">Method</span>
            <select className={input} value={form.method} onChange={e => setForm({ ...form, method: e.target.value as Payment['method'] })}>
              {['mobile money', 'bank', 'cash', 'cheque'].map(m => <option key={m} value={m}>{m}</option>)}
            </select></label>
          <label className="block"><span className="text-xs text-muted-foreground">Reference</span>
            <input className={input} value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="e.g. MPESA code" /></label>
          <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Save Payment</button>
        </form>
        <div className="lg:col-span-2 glass-card overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border bg-muted/30">
              {['Date', 'Debtor', 'Amount', 'Method', 'Reference'].map(h => <th key={h} className="text-left text-xs text-muted-foreground font-medium py-3 px-4">{h}</th>)}
            </tr></thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} className="border-b border-border/30">
                  <td className="py-3 px-4 text-sm text-muted-foreground">{p.date}</td>
                  <td className="py-3 px-4 text-sm text-foreground">{name(p.debtorId)}</td>
                  <td className="py-3 px-4 text-sm text-success font-semibold">{formatCurrency(p.amount)}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground capitalize">{p.method}</td>
                  <td className="py-3 px-4 text-sm font-mono text-muted-foreground">{p.reference || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && <p className="p-12 text-center text-muted-foreground">No payments yet.</p>}
        </div>
      </div>
    </div>
  );
}
