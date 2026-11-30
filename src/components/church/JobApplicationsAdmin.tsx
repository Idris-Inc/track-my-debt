import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { applicationStatuses } from '@/data/job-application';
import type { ContentItem } from '@/data/church-content';

export default function JobApplicationsAdmin({ jobs }: { jobs: ContentItem[] }) {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['job-applications'], queryFn: async () => {
    const { data, error } = await supabase.from('job_applications').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  } });
  const update = useMutation({ mutationFn: async ({ id, status }: { id: string; status: string }) => {
    if (!(applicationStatuses as readonly string[]).includes(status)) throw new Error('Invalid review status');
    const { data, error } = await supabase.from('job_applications').update({ status }).eq('id', id).select('status').single();
    if (error || data?.status !== status) throw new Error('Review status was not saved.');
  }, onSuccess: () => { void client.invalidateQueries({ queryKey: ['job-applications'] }); toast.success('Review status saved.'); }, onError: () => toast.error('Review status was not saved. Try again.') });
  return <div className="space-y-5">
    <div className="flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Newest applications first · {query.data?.length ?? 0}</p><Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw />Refresh</Button></div>
    <p className="text-sm text-muted-foreground">Applications are stored here. Email alerts are not enabled yet.</p>
    {query.isPending ? <p>Loading applications…</p> : query.isError ? <p role="alert">Applications could not be loaded. Try refreshing.</p> : !query.data.length ? <p>No applications yet.</p> : <div className="space-y-4">{query.data.map(row => <article key={row.id} className="border border-border rounded-md bg-background p-5">
      <div className="flex flex-wrap gap-4 justify-between"><div className="min-w-0"><p className="text-xs text-muted-foreground">{jobs.find(job => job.id === row.job_id)?.data.title || 'Vacancy'} · {new Date(row.created_at).toLocaleString()}</p><h3 className="text-lg font-semibold break-words mt-1">{row.full_name}</h3><p className="text-sm break-all mt-1">{row.email}</p>{row.phone && <p className="text-sm">{row.phone}</p>}</div><label className="text-sm">Review status<select aria-label={`Review status for ${row.full_name}`} disabled={update.isPending} className="block border border-border bg-background p-2 mt-1 rounded-sm" value={row.status} onChange={e => update.mutate({ id: row.id, status: e.target.value })}>{applicationStatuses.map(status => <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>)}</select></label></div>
      {row.message && <p className="whitespace-pre-line break-words mt-4">{row.message}</p>}
      {row.cv_link.startsWith('https://') && <Button asChild variant="outline" className="mt-4"><a href={row.cv_link} target="_blank" rel="noreferrer">Open CV / portfolio</a></Button>}
    </article>)}</div>}
  </div>;
}