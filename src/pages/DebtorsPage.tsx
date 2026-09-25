import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Upload, Plus, MoreHorizontal, Eye, Phone, DollarSign, FileText, Sparkles, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import AddDebtorDialog from '@/components/debtors/AddDebtorDialog';
import LogActivityDialog from '@/components/debtors/LogActivityDialog';
import RecordPaymentDialog from '@/components/debtors/RecordPaymentDialog';
import type { Debtor } from '@/data/debtors';
import { formatCurrency, getStatusColor, DebtorStatus } from '@/data/debtors';
import { useStore } from '@/data/store';

export default function DebtorsPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<DebtorStatus | 'all'>('all');
  const navigate = useNavigate();
  const { debtors: sampleDebtors, addDebtors, deleteDebtor } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const importCsv = async (f?: File) => {
    if (!f) return;
    const lines = (await f.text()).split(/\r?\n/).filter(Boolean);
    const head = lines.shift()!.toLowerCase().split(',').map(h => h.trim());
    const col = (row: string[], k: string) => row[head.findIndex(h => h.includes(k))]?.trim() ?? '';
    const rows = lines.map(l => l.split(',')).map(r => ({ name: col(r, 'name'), contact: col(r, 'contact') || col(r, 'phone'), balance: Number(col(r, 'balance').replace(/[^0-9.]/g, '')) || 0, currency: 'TZS', reason: col(r, 'reason') || '—', status: 'unreached' as const, registeredDate: new Date().toISOString().slice(0, 10) })).filter(r => r.name);
    addDebtors(rows); toast.success(`Imported ${rows.length} debtors`);
  };
  const [addOpen, setAddOpen] = useState(false);
  const [logFor, setLogFor] = useState<Debtor | null>(null);
  const [payFor, setPayFor] = useState<Debtor | null>(null);
  const [delFor, setDelFor] = useState<Debtor | null>(null);

  const filtered = sampleDebtors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.refNumber.toLowerCase().includes(search.toLowerCase()) ||
      d.contact.includes(search);
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Debtors</h1>
          <p className="text-muted-foreground text-sm mt-1">{sampleDebtors.length} registered debtors</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept=".csv" hidden onChange={e => importCsv(e.target.files?.[0])} />
          <button onClick={() => fileRef.current?.click()} title="CSV with columns: name, contact, balance, reason" className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg text-sm hover:bg-muted/80 transition-colors">
            <Upload className="w-4 h-4" /> Import
          </button>
          <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" /> Add Debtor
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, reference, or contact..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-muted rounded-lg pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {(['all', 'unreached', 'contacted', 'negotiated', 'paying', 'defaulted'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Reference</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Name</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Contact</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Balance</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Reason</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Status</th>
              <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">Last Contact</th>
              <th className="w-12 py-3 px-4"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((debtor, i) => (
              <tr
                key={debtor.id}
                onClick={() => navigate(`/debtors/${debtor.id}`)}
                className="border-b border-border/30 hover:bg-muted/20 cursor-pointer transition-colors"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <td className="py-3 px-4 text-sm font-mono text-primary">{debtor.refNumber}</td>
                <td className="py-3 px-4 text-sm text-foreground font-medium">{debtor.name}</td>
                <td className="py-3 px-4 text-sm text-muted-foreground">{debtor.contact}</td>
                <td className="py-3 px-4 text-sm text-foreground font-semibold">{formatCurrency(debtor.balance)}</td>
                <td className="py-3 px-4 text-sm text-muted-foreground">{debtor.reason}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${getStatusColor(debtor.status)}`}>
                    {debtor.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-muted-foreground">{debtor.lastContact || '—'}</td>
                <td className="py-2 px-4" onClick={e => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Actions for ${debtor.name}`} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground">
                      <MoreHorizontal className="w-4 h-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => navigate(`/debtors/${debtor.id}`)}><Eye className="w-4 h-4 mr-2" /> View profile</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/debtors/${debtor.id}`)}><Sparkles className="w-4 h-4 mr-2" /> AI next action</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLogFor(debtor)}><Phone className="w-4 h-4 mr-2" /> Log activity</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPayFor(debtor)}><DollarSign className="w-4 h-4 mr-2" /> Record payment</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/letters')}><FileText className="w-4 h-4 mr-2" /> Generate letter</DropdownMenuItem>
                      <DropdownMenuItem asChild><a href={`tel:${debtor.contact}`}><Phone className="w-4 h-4 mr-2" /> Call {debtor.contact}</a></DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setDelFor(debtor)} className="text-destructive focus:text-destructive"><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">No debtors found matching your criteria.</div>
        )}
      </div>
      <AddDebtorDialog open={addOpen} onOpenChange={setAddOpen} />
      <LogActivityDialog debtor={logFor} open={!!logFor} onOpenChange={o => !o && setLogFor(null)} />
      <RecordPaymentDialog debtor={payFor} open={!!payFor} onOpenChange={o => !o && setPayFor(null)} />
      <AlertDialog open={!!delFor} onOpenChange={o => !o && setDelFor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {delFor?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the debtor and their activity history. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (delFor) { deleteDebtor(delFor.id); toast.success('Debtor deleted'); } setDelFor(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
