import { useState } from 'react';
import { Sparkles, Loader2, Copy, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useStore } from '@/data/store';
import { Debtor } from '@/data/debtors';
import type { ActivityPrefill } from './LogActivityDialog';

interface Rec { action: string; title: string; priority: string; timing: string; rationale: string; script: string; suggestedPlan: string; riskScore: number }

const prioColor: Record<string, string> = {
  low: 'bg-muted text-muted-foreground', medium: 'bg-info/20 text-info', high: 'bg-warning/20 text-warning', urgent: 'bg-destructive/20 text-destructive',
};
const actionToType: Record<string, ActivityPrefill['type']> = { call: 'call', sms: 'call', visit: 'visit', letter: 'letter' };

export default function AIRecommendation({ debtor, onApply }: { debtor: Debtor; onApply: (p: ActivityPrefill) => void }) {
  const { payments } = useStore();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [rec, setRec] = useState<Rec | null>(null);
  const [error, setError] = useState('');

  const run = async () => {
    setLoading(true); setError('');
    const { activities, ...profile } = debtor;
    const { data, error } = await supabase.functions.invoke('recommend-action', {
      body: { debtor: { ...profile, recentActivities: activities.slice(0, 15) }, payments: payments.filter(p => p.debtorId === debtor.id), notes },
    });
    setLoading(false);
    let msg = data?.error as string | undefined;
    if (error && !msg) {
      try { msg = (await (error as { context?: Response }).context?.json())?.error; } catch { /* ignore */ }
      msg ||= 'Could not get a recommendation. Please try again.';
    }
    if (msg) { setError(msg); toast.error(msg); return; }
    setRec(data.recommendation);
  };

  const risk = rec ? Math.max(0, Math.min(100, Number(rec.riskScore) || 0)) : 0;

  return (
    <div className="glass-card p-5 space-y-4 border border-primary/20">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center"><Sparkles className="w-4 h-4 text-primary" /></div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">AI Next Best Action</h3>
          <p className="text-xs text-muted-foreground">Uses this debtor's profile, activity and payment history</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ai-notes" className="text-xs text-muted-foreground">Extra context (optional)</Label>
        <Textarea id="ai-notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Says he starts a new job next month" />
      </div>
      <Button onClick={run} disabled={loading} className="w-full">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analysing…</> : <><Sparkles className="w-4 h-4" /> {rec ? 'Regenerate' : 'Recommend next action'}</>}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}

      {rec && !loading && (
        <div className="space-y-4 animate-fade-in">
          <div className="rounded-lg bg-muted/40 p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full ${prioColor[rec.priority] ?? prioColor.medium}`}>{rec.priority}</span>
              <span className="text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full bg-primary/15 text-primary">{rec.action.replace('_', ' ')}</span>
              <span className="text-xs text-muted-foreground ml-auto">{rec.timing}</span>
            </div>
            <p className="text-base font-semibold text-foreground">{rec.title}</p>
            <p className="text-sm text-muted-foreground">{rec.rationale}</p>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Default risk</span><span className="text-foreground font-medium">{risk}%</span></div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className={`h-full rounded-full ${risk > 66 ? 'bg-destructive' : risk > 33 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${risk}%` }} />
            </div>
          </div>

          {rec.script && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">Suggested script</p>
                <button onClick={() => { navigator.clipboard.writeText(rec.script); toast.success('Copied'); }} className="text-xs text-primary flex items-center gap-1"><Copy className="w-3 h-3" /> Copy</button>
              </div>
              <p className="text-sm text-foreground bg-muted/30 rounded-lg p-3 italic">"{rec.script}"</p>
            </div>
          )}
          {rec.suggestedPlan && (
            <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">Suggested plan</p><p className="text-sm text-foreground">{rec.suggestedPlan}</p></div>
          )}
          <Button variant="secondary" className="w-full" onClick={() => onApply({ type: actionToType[rec.action] ?? 'note', description: `${rec.title} (AI recommended)` })}>
            <CheckCircle2 className="w-4 h-4" /> Log this action
          </Button>
          <p className="text-[10px] text-muted-foreground text-center">AI suggestion — always use your own judgement.</p>
        </div>
      )}
    </div>
  );
}
