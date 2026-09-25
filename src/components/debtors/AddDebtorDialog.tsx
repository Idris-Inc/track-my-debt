import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore, today } from '@/data/store';

const empty = { name: '', contact: '', balance: '', reason: 'Left the Job', employer: '', address: '', idNumber: '' };

export default function AddDebtorDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addDebtors } = useStore();
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 3) er.name = 'Enter the full name';
    if (!/^(\+?255|0)\d{9}$/.test(f.contact.replace(/\s/g, ''))) er.contact = 'Enter a valid Tanzanian phone number';
    if (!(Number(f.balance) > 0)) er.balance = 'Balance must be greater than 0';
    setErrors(er);
    if (Object.keys(er).length) return;
    addDebtors([{ ...f, name: f.name.trim(), contact: f.contact.replace(/\s/g, ''), balance: Number(f.balance), currency: 'TZS', status: 'unreached', registeredDate: today() }]);
    toast.success(`${f.name} added`);
    setF(empty); onOpenChange(false);
  };

  const field = (k: keyof typeof empty, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-invalid={!!errors[k]} className={errors[k] ? 'border-destructive' : ''} {...props} />
      {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add debtor</DialogTitle>
          <DialogDescription>Register a new debtor. Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {field('name', 'Full name *', { placeholder: 'e.g. Amina Hassan' })}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('contact', 'Phone *', { placeholder: '07XX XXX XXX', inputMode: 'tel' })}
            {field('balance', 'Balance (TZS) *', { type: 'number', min: 1, placeholder: '0' })}
          </div>
          <div className="space-y-1.5">
            <Label>Reason</Label>
            <Select value={f.reason} onValueChange={v => setF({ ...f, reason: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['Left the Job', 'Student approved payment', 'Loan default', 'Unpaid invoice', 'Other'].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('employer', 'Employer')}
            {field('idNumber', 'ID number')}
          </div>
          {field('address', 'Address')}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Add debtor</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
