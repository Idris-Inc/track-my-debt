import { useState } from 'react';
import { Printer, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useStore, today } from '@/data/store';
import { formatCurrency } from '@/data/debtors';

const templates = {
  reminder: { title: 'Friendly Payment Reminder', body: (n: string, amt: string) => `Dear ${n},\n\nOur records show an outstanding balance of ${amt} on your account. We kindly request that you settle this amount or contact us to agree on a convenient repayment plan within 14 days.\n\nThank you for your cooperation.` },
  demand: { title: 'Formal Demand Letter', body: (n: string, amt: string) => `Dear ${n},\n\nDespite previous reminders, the sum of ${amt} remains unpaid. You are hereby required to pay the full amount within 7 days of the date of this letter. Failure to do so will result in further recovery action.` },
  legal: { title: 'Final Notice Before Legal Action', body: (n: string, amt: string) => `Dear ${n},\n\nTAKE NOTICE that unless the outstanding sum of ${amt} is paid in full within 7 days, we shall commence legal proceedings against you without further notice, and all costs incurred shall be borne by you.` },
};
type T = keyof typeof templates;

export default function LettersPage() {
  const { debtors, settings, addActivity } = useStore();
  const [debtorId, setDebtorId] = useState(debtors[0]?.id ?? '');
  const [tpl, setTpl] = useState<T>('reminder');
  const d = debtors.find(x => x.id === debtorId);
  const t = templates[tpl];

  const send = () => {
    if (!d) return;
    addActivity(d.id, { type: 'letter', date: today(), description: `${t.title} sent`, outcome: 'Dispatched' });
    toast.success(`Letter logged for ${d.name}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Letter Generation</h1>
        <p className="text-muted-foreground text-sm mt-1">Generate, print and log demand letters</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-5 space-y-4 print:hidden">
          <label className="block text-sm">
            <span className="text-muted-foreground text-xs">Debtor</span>
            <select value={debtorId} onChange={e => setDebtorId(e.target.value)} className="mt-1 w-full bg-muted rounded-lg px-3 py-2 text-sm text-foreground">
              {debtors.map(x => <option key={x.id} value={x.id}>{x.name} — {x.refNumber}</option>)}
            </select>
          </label>
          <div className="space-y-2">
            <span className="text-muted-foreground text-xs">Template</span>
            {(Object.keys(templates) as T[]).map(k => (
              <button key={k} onClick={() => setTpl(k)} className={`w-full text-left px-3 py-2 rounded-lg text-sm ${tpl === k ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground hover:bg-muted/80'}`}>
                {templates[k].title}
              </button>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => window.print()} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg text-sm"><Printer className="w-4 h-4" /> Print</button>
            <button onClick={send} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"><Send className="w-4 h-4" /> Mark Sent</button>
          </div>
        </div>
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-8 text-card-foreground">
          {d ? (
            <div className="space-y-4 text-sm leading-relaxed">
              <div className="border-b border-border pb-4">
                <p className="font-bold text-lg">{settings.company}</p>
                <p className="text-muted-foreground">{settings.address} · {settings.phone} · {settings.email}</p>
              </div>
              <div className="flex justify-between"><span>Ref: {d.refNumber}</span><span>Date: {today()}</span></div>
              <div><p>{d.name}</p><p className="text-muted-foreground">{d.address || ''} {d.contact}</p></div>
              <p className="font-bold uppercase">RE: {t.title}</p>
              <p className="whitespace-pre-line">{t.body(d.name, formatCurrency(d.balance))}</p>
              <div className="pt-8"><p>Yours faithfully,</p><p className="pt-8 font-semibold">{settings.signatory}</p><p className="text-muted-foreground">{settings.company}</p></div>
            </div>
          ) : <p className="text-muted-foreground">No debtors available.</p>}
        </div>
      </div>
    </div>
  );
}
