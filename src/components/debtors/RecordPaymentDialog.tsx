import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore, today, Payment } from '@/data/store';
import { Debtor, formatCurrency } from '@/data/debtors';

export default function RecordPaymentDialog({ debtor, open, onOpenChange }: { debtor: Debtor | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addPayment } = useStore();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [method, setMethod] = useState<Payment['method']>('mobile money');
  const [reference, setReference] = useState('');
  useEffect(() => { if (open) { setAmount(''); setReference(''); setDate(today()); } }, [open]);
  if (!debtor) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(amount);
    if (!(n > 0)) return toast.error('Enter an amount greater than 0');
    if (n > debtor.balance) return toast.error('Amount is more than the outstanding balance');
    addPayment({ debtorId: debtor.id, amount: n, date, method, reference: reference.trim() });
    toast.success(`Payment of ${formatCurrency(n)} recorded`); onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>{debtor.name} · outstanding {formatCurrency(debtor.balance)}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="pamt">Amount (TZS) *</Label><Input id="pamt" type="number" min={1} value={amount} onChange={e => setAmount(e.target.value)} autoFocus /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label htmlFor="pdate">Date</Label><Input id="pdate" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Method</Label>
              <Select value={method} onValueChange={v => setMethod(v as Payment['method'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['mobile money', 'bank', 'cash', 'cheque'].map(m => <SelectItem key={m} value={m} className="capitalize">{m}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="pref">Reference</Label><Input id="pref" value={reference} onChange={e => setReference(e.target.value)} placeholder="e.g. M-Pesa code" /></div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save payment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
