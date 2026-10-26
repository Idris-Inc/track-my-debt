import { useEffect, useState } from 'react';
import { Printer, RefreshCw, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import type { ContentItem } from '@/data/church-content';
import type { Tables } from '@/integrations/supabase/types';

export default function EventRegistrationsAdmin({ events }: { events: ContentItem[] }) {
  const [eventId, setEventId] = useState('');
  const [rows, setRows] = useState<Tables<'event_registrations'>[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  async function load() {
    setLoading(true); setLoaded(false); setMessage('');
    let query = supabase.from('event_registrations').select('*').order('created_at', { ascending: false });
    if (eventId) query = query.eq('event_id', eventId);
    const { data, error } = await query;
    setLoading(false);
    if (error) { setRows([]); setMessage('Registrations could not be loaded. Try again.'); }
    else { setRows(data ?? []); setLoaded(true); }
  }
  useEffect(() => { void load(); }, [eventId]);
  return <div className="registration-report space-y-5">
    <div className="registration-controls flex flex-wrap gap-3 items-center"><select aria-label="Filter registrations by event" value={eventId} onChange={e => setEventId(e.target.value)} className="border border-border bg-background px-3 py-2 max-w-full"><option value="">All events</option>{events.map(e => <option key={e.id} value={e.id}>{e.data.title}</option>)}</select><Button variant="outline" disabled={loading} onClick={load}><RefreshCw />Refresh</Button><Button disabled={!loaded || !rows.length || loading} onClick={() => window.print()}><Printer />Print registrations</Button></div>
    <h3 className="text-xl font-semibold">{events.find(e => e.id === eventId)?.data.title || 'Event registrations'} · {rows.length}</h3>
    {message && <p role="alert">{message}</p>}{loading ? <p>Loading registrations…</p> : loaded && !rows.length ? <p>No registrations yet.</p> : <div className="overflow-x-auto"><table className="w-full text-sm bg-background"><thead><tr className="text-left border-b border-border">{['Event', 'Name', 'Email', 'Phone', 'Church', 'Additional details', 'Submitted'].map(h => <th key={h} className="p-3">{h}</th>)}<th className="registration-controls p-3">Actions</th></tr></thead><tbody>{rows.map(r => <tr key={r.id} className="border-b border-border"><td className="p-3">{events.find(e => e.id === r.event_id)?.data.title || r.event_id}</td><td className="p-3">{r.full_name}</td><td className="p-3 break-all">{r.email}</td><td className="p-3">{r.phone}</td><td className="p-3">{r.church}</td><td className="p-3 whitespace-pre-line">{r.notes}</td><td className="p-3">{new Date(r.created_at).toLocaleString()}</td><td className="registration-controls p-3"><Button variant="ghost" size="icon" aria-label="Delete registration" onClick={async () => { if (!window.confirm('Delete this registration permanently?')) return; const { error } = await supabase.from('event_registrations').delete().eq('id', r.id); if (error) setMessage('Could not delete registration.'); else setRows(all => all.filter(x => x.id !== r.id)); }}><Trash2 /></Button></td></tr>)}</tbody></table></div>}
  </div>;
}