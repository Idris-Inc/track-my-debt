import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore, today } from '@/data/store';
import { Activity, Debtor, DebtorStatus } from '@/data/debtors';

export interface ActivityPrefill { type?: Activity['type']; description?: string }

export default function LogActivityDialog({ debtor, open, onOpenChange, prefill }: { debtor: Debtor | null; open: boolean; onOpenChange: (o: boolean) => void; prefill?: ActivityPrefill }) {
  const { addActivity } = useStore();
  const [type, setType] = useState<Activity['type']>('call');
  const [date, setDate] = useState(today());
  const [description, setDescription] = useState('');
  const [outcome, setOutcome] = useState('');
  const [status, setStatus] = useState<DebtorStatus | 'keep'>('keep');

  useEffect(() => {
    if (open) { setType(prefill?.type ?? 'call'); setDescription(prefill?.description ?? ''); setOutcome(''); setStatus('keep'); setDate(today()); }
  }, [open, prefill]);

  if (!debtor) return null;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return toast.error('Add a short description');
    addActivity(debtor.id, { type, date, description: description.trim(), outcome: outcome.trim() || undefined }, status === 'keep' ? undefined : status);
    toast.success('Activity logged'); onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log activity</DialogTitle>
          <DialogDescription>{debtor.name} · {debtor.refNumber}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>Type</Label>
              <Select value={type} onValueChange={v => setType(v as Activity['type'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['call', 'visit', 'letter', 'note'].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label htmlFor="adate">Date</Label><Input id="adate" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="adesc">What happened? *</Label><Textarea id="adesc" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Called debtor about outstanding balance" /></div>
          <div className="space-y-1.5"><Label htmlFor="aout">Outcome</Label><Input id="aout" value={outcome} onChange={e => setOutcome(e.target.value)} placeholder="e.g. Promised to pay on Friday" /></div>
          <div className="space-y-1.5"><Label>Update status</Label>
            <Select value={status} onValueChange={v => setStatus(v as DebtorStatus | 'keep')}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="keep">Keep current ({debtor.status})</SelectItem>
                {['unreached', 'contacted', 'negotiated', 'paying', 'defaulted'].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save activity</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
