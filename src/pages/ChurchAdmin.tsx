import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2, LogOut, Upload, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { defaults, photos, singletonKinds, type ContentItem, type ContentData } from '@/data/church-content';
import type { Session } from '@supabase/supabase-js';

const kinds = ['analytics', 'nav', 'page', 'live', 'footer', 'slide', 'story', 'event', 'ministry', 'leader', 'church', 'prayer', 'brand', 'about', 'home', 'requests'];
const kindLabels: Record<string, string> = { analytics: 'Visitor analytics', nav: 'Menu links', page: 'Custom pages', live: 'Watch Live', footer: 'Footer', slide: 'Hero slides', story: 'News stories', event: 'Events', ministry: 'Ministries', leader: 'Team leaders', church: 'Churches', prayer: 'Prayer section', brand: 'Logo & name', about: 'About page', home: 'Homepage', requests: 'Prayer requests' };
type PrayerRequest = { id: string; name: string | null; email: string | null; kind: string; message: string; keep_private: boolean; approved: boolean; created_at: string };
const templates: Record<string, ContentData> = {
  slide: { title: '', text: '', eyebrow: '', image: photos.group, alt: '', label: 'Learn more', href: '/about', caption: '', detail: '' },
  story: { title: '', text: '', body: '', image: photos.group, category: 'Field life', date: '' },
  event: { title: '', day: '', month: '', place: '' },
  ministry: { title: '', text: '', body: '', image: photos.meeting, leader: '', contact: '' },
  leader: { title: '', position: '', image: photos.speaker, bio: '', email: '', phone: '', facebook: '', instagram: '', x: '', youtube: '' },
  church: { title: '', district: '', location: '', worshipTime: '', mapLink: '', image: photos.group, pastor: '', pastorImage: photos.preacher },
  nav: { title: '', href: '/' },
  page: { title: '', slug: '', eyebrow: '', text: '', body: '', image: photos.group },
  live: { ...defaults.find(d => d.kind === 'live')!.data },
  footer: { ...defaults.find(d => d.kind === 'footer')!.data },
  brand: { ...defaults.find(d => d.kind === 'brand')!.data },
  prayer: { ...defaults.find(d => d.kind === 'prayer')!.data },
};
const fieldNames: Record<string, string> = { text: 'Summary', body: 'Full story', image: 'Photo', href: 'Button link', label: 'Button label', eyebrow: 'Small heading', alt: 'Photo description', secondaryImage: 'Second photo', aboutImage: 'Mission photo', faithImage: 'Faith invitation photo', worshipImage: 'Worship photo', title: 'Title / name', logoImage: 'Logo', pastorImage: 'District pastor photo', pastor: 'District pastor name', mapLink: 'Map link (https://…)', verses: 'Verses (one per line: quote | reference)', prayerHours: 'Prayer hours (separate with |)', joinLink: 'Join prayer link', bio: 'Full profile', facebook: 'Facebook link', instagram: 'Instagram link', x: 'X link', youtube: 'YouTube link', slug: 'Page address (lowercase-words, shown at /p/…)', streamLink: 'Stream link (YouTube or Facebook https://…)', isLive: 'Live now? (yes / no)', buttonLabel: 'Button label' };
const withDefaults = (item: ContentItem): ContentItem => { const base = defaults.find(d => d.kind === item.kind && singletonKinds.includes(d.kind)); return base ? { ...item, data: { ...base.data, ...item.data } } : item; };

export default function ChurchAdmin() {
  const client = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [kind, setKind] = useState('slide');
  const [selected, setSelected] = useState<ContentItem | null>(null);
  const [requests, setRequests] = useState<PrayerRequest[]>([]);
  const [views, setViews] = useState<{ path: string; visitor_id: string; device: string | null; referrer: string | null; created_at: string }[]>([]);
  useEffect(() => { if (allowed && kind === 'analytics') supabase.from('page_views').select('path,visitor_id,device,referrer,created_at').gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString()).order('created_at', { ascending: false }).limit(5000).then(({ data, error }) => { if (error) setMessage(error.message); else setViews(data ?? []); }); }, [allowed, kind]);
  useEffect(() => { if (allowed && kind === 'requests') supabase.from('prayer_requests').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { if (error) setMessage(error.message); else setRequests(data as PrayerRequest[]); }); }, [allowed, kind]);
  async function moderate(id: string, approve: boolean | null) {
    const { error } = approve === null ? await supabase.from('prayer_requests').delete().eq('id', id) : await supabase.from('prayer_requests').update({ approved: approve }).eq('id', id);
    if (error) { setMessage(error.message); return; }
    setRequests(r => approve === null ? r.filter(x => x.id !== id) : r.map(x => x.id === id ? { ...x, approved: approve } : x)); client.invalidateQueries({ queryKey: ['prayer-wall'] });
  }
  useEffect(() => {
    let live = true;
    const check = async (current: Session | null) => {
      if (!live) return;
      setSession(current); setChecking(true); setAllowed(false);
      if (current) {
        const { data, error } = await supabase.rpc('is_church_admin');
        if (!live) return;
        setAllowed(data === true);
        if (error) setMessage(error.message);
      }
      if (live) setChecking(false);
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => { window.setTimeout(() => check(current), 0); });
    return () => { live = false; listener.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!allowed) return;
    supabase.from('church_content').select('*').order('position').then(({ data, error }) => {
      if (error) setMessage(error.message);
      else setItems(data as ContentItem[]);
    });
  }, [allowed]);
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPassword(''); setBusy(false); if (error) setMessage(error.message);
  }
  async function initialise() {
    setBusy(true);
    const { data, error } = await supabase.from('church_content').insert(defaults.map(({ id: _id, ...item }) => item)).select();
    if (error) setMessage(error.message); else { setItems(data as ContentItem[]); setMessage('Website content is ready to edit.'); client.invalidateQueries({ queryKey: ['church-content'] }); }
    setBusy(false);
  }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!selected) return;
    if (!selected.data.title && !['home'].includes(selected.kind)) { setMessage('A title is required.'); return; }
    if (selected.kind === 'page') { const slug = (selected.data.slug || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (!slug) { setMessage('A page address is required.'); return; } selected.data.slug = slug; }
    if (selected.kind === 'nav' && !/^(\/(?!\/)|https:\/\/)/.test(selected.data.href || '')) { setMessage('Menu link must start with / or https://'); return; }
    setBusy(true); setMessage('');
    const payload = { kind: selected.kind, data: selected.data, position: selected.position, published: selected.published };
    const result = selected.id ? await supabase.from('church_content').update(payload).eq('id', selected.id).select().single() : await supabase.from('church_content').insert(payload).select().single();
    if (result.error) setMessage(result.error.message);
    else {
      const saved = result.data as ContentItem;
      setItems((all) => [...all.filter((item) => item.id !== saved.id), saved].sort((a,b) => a.position - b.position)); setSelected(saved);
      client.invalidateQueries({ queryKey: ['church-content'] }); setMessage(saved.published ? 'Saved and published.' : 'Draft saved.');
    }
    setBusy(false);
  }
  async function upload(file: File | undefined, key: string) {
    if (!file || !selected) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) { setMessage('Choose a JPG, PNG or WebP photo under 20 MB.'); return; }
    setBusy(true);
    const extension = file.type.split('/')[1]; const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('church-media').upload(path, file, { contentType: file.type });
    if (error) setMessage(error.message); else { setSelected((item) => item ? { ...item, data: { ...item.data, [key]: `storage:${path}` } } : item); setMessage('Photo uploaded. Save to apply it.'); }
    setBusy(false);
  }
  async function remove() {
    if (!selected?.id || !window.confirm('Delete this content permanently?')) return;
    setBusy(true); const { error } = await supabase.from('church_content').delete().eq('id', selected.id);
    if (error) setMessage(error.message); else { setItems(items.filter((item) => item.id !== selected.id)); setSelected(null); client.invalidateQueries({ queryKey: ['church-content'] }); setMessage('Content deleted.'); } setBusy(false);
  }
  const inputClass = 'w-full rounded-sm border border-border bg-background text-foreground px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring';
  return <div className="ectf min-h-screen bg-secondary">
    <header className="bg-background border-b border-border"><div className="max-w-7xl mx-auto p-5 flex flex-wrap items-center justify-between gap-4"><Link to="/" className="flex items-center gap-2 text-sm"><ArrowLeft className="w-4 h-4" />ECF website</Link><p className="font-semibold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-primary" />Content administration</p>{session && <Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut />Sign out</Button>}</div></header>
    {checking ? <p className="p-12 text-center">Checking access…</p> : !session ? <main className="max-w-md mx-auto px-6 py-16"><h1 className="text-3xl font-semibold mb-8">Administrator sign in</h1><form onSubmit={login} className="space-y-5"><label className="block text-sm font-semibold">Email<input required type="email" autoComplete="username" className={`${inputClass} mt-2`} value={email} onChange={e=>setEmail(e.target.value)} /></label><label className="block text-sm font-semibold">Password<input required type="password" autoComplete="current-password" className={`${inputClass} mt-2`} value={password} onChange={e=>setPassword(e.target.value)} /></label><Button disabled={busy} className="w-full">Sign in</Button></form><Button variant="outline" className="w-full mt-4" disabled={busy} onClick={async()=>{setBusy(true); const result=await lovable.auth.signInWithOAuth('google',{redirect_uri:`${window.location.origin}/admin`}); if(result.error) setMessage(result.error.message);setBusy(false);}}>Continue with Google</Button><Button variant="link" className="mt-3 px-0" disabled={busy || !email} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${window.location.origin}/admin`}});setMessage(error?.message ?? 'Check your email for a sign-in link.');setBusy(false);}}>Email me a sign-in link</Button><Button variant="link" className="mt-1 px-0 block" disabled={busy || !email} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});setMessage(error?.message ?? 'Check your email for a password reset link.');setBusy(false);}}>Forgot password? Email me a reset link</Button><p role="status" className="text-sm mt-5">{message}</p></main> : !allowed ? <main className="max-w-xl mx-auto p-12"><h1 className="text-3xl font-semibold">Administrator access required</h1><p className="mt-4">This account is not authorised to manage the church website.</p><p role="status">{message}</p></main> : <main className="max-w-7xl mx-auto p-5 md:p-8"><h1 className="text-3xl font-semibold">Website content</h1><p role="status" className="my-4 min-h-6 text-sm">{message}</p>{!items.length ? <Button disabled={busy} onClick={initialise}><Plus />Set up current website content</Button> : <><div className="flex flex-wrap gap-2 border-b border-border pb-4 mb-6" role="tablist">{kinds.map(value=><Button key={value} role="tab" aria-selected={kind===value} variant={kind===value?'default':'outline'} onClick={()=>{setKind(value);setSelected(null);}}>{kindLabels[value]}</Button>)}</div>{kind === 'analytics' ? <Analytics views={views} /> : kind === 'requests' ? <div className="space-y-3 max-w-4xl">{!requests.length && <p className="text-muted-foreground">No prayer requests yet.</p>}{requests.map(r => <article key={r.id} className="bg-background border border-border rounded-md p-4"><p className="text-xs text-muted-foreground">{r.kind} · {new Date(r.created_at).toLocaleString()} · {r.name || 'Anonymous'}{r.email ? ` · ${r.email}` : ''}{r.keep_private ? ' · name private' : ''}</p><p className="mt-2 whitespace-pre-line">{r.message}</p><div className="flex gap-2 mt-3"><Button size="sm" variant={r.approved ? 'outline' : 'default'} onClick={() => moderate(r.id, !r.approved)}>{r.approved ? 'Hide from wall' : 'Approve for wall'}</Button><Button size="sm" variant="destructive" onClick={() => window.confirm('Delete this request?') && moderate(r.id, null)}><Trash2 />Delete</Button></div></article>)}</div> : <div className="grid md:grid-cols-[280px_1fr] gap-8"><aside><div className="space-y-2">{items.filter(item=>item.kind===kind).map(item=><Button key={item.id} variant={selected?.id===item.id?'secondary':'ghost'} className="w-full h-auto min-h-14 whitespace-normal text-left justify-start" onClick={()=>setSelected(withDefaults(item))}><span>{item.data.title || kindLabels[item.kind]}<span className="block text-xs text-muted-foreground mt-1">{item.published?'Published':'Draft'} · Order {item.position}</span></span></Button>)}</div>{templates[kind] && <Button className="mt-4" variant="outline" onClick={()=>setSelected({id:'',kind,data:{...templates[kind]},position:items.filter(i=>i.kind===kind).length,published:false})}><Plus />Add {kindLabels[kind].toLowerCase()}</Button>}</aside>{selected ? <form onSubmit={save} className="space-y-5 max-w-3xl"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold">{selected.id?'Edit':'New'}: {kindLabels[kind]}</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selected.published} onChange={e=>setSelected({...selected,published:e.target.checked})} />Published</label></div>{Object.entries(selected.data).map(([key,value])=><label key={key} className="block text-sm font-semibold">{fieldNames[key] || key.replace(/([A-Z])/g,' $1').replace(/^./,v=>v.toUpperCase())}{key.toLowerCase().includes('image') ? <div className="mt-2 space-y-3"><select aria-label={fieldNames[key] || key} className={inputClass} value={value.startsWith('storage:')?'uploaded':value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})}>{value.startsWith('storage:') && <option value="uploaded">Uploaded photo</option>}{Object.entries(photos).map(([name,url])=><option key={name} value={url}>{name}</option>)}</select><span className="flex items-center gap-2 font-normal"><Upload className="w-4 h-4" /><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files?.[0],key)} /></span></div> : ['text','body','mission','aboutText','faithText','givingText'].includes(key) ? <textarea className={`${inputClass} mt-2`} rows={key==='body'?8:3} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})} /> : <input className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})} />}</label>)}<label className="block text-sm font-semibold">Order<input type="number" min="0" className={`${inputClass} mt-2`} value={selected.position} onChange={e=>setSelected({...selected,position:Number(e.target.value)})} /></label><div className="flex justify-between gap-3"><Button disabled={busy} type="submit"><Save />{busy?'Saving…':'Save content'}</Button>{selected.id && <Button type="button" variant="destructive" disabled={busy} onClick={remove}><Trash2 />Delete</Button>}</div></form>   : <p className="text-muted-foreground py-8">Select an item to edit.</p>}</div>}</>}</main>}
  </div>;
}
function Analytics({ views }: { views: { path: string; visitor_id: string; device: string | null; referrer: string | null; created_at: string }[] }) {
  const count = (key: (v: typeof views[number]) => string) => Object.entries(views.reduce<Record<string, number>>((a, v) => { const k = key(v); a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  const today = new Date().toISOString().slice(0, 10);
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
  const perDay = days.map(d => views.filter(v => v.created_at.startsWith(d)).length); const max = Math.max(1, ...perDay);
  const visitors = new Set(views.map(v => v.visitor_id)).size;
  const stats = [['Page views (30 days)', views.length], ['Unique visitors', visitors], ['Views today', views.filter(v => v.created_at.startsWith(today)).length], ['Pages per visitor', visitors ? (views.length / visitors).toFixed(1) : '0']];
  const List = ({ title, rows }: { title: string; rows: [string, number][] }) => <div className="bg-background border border-border rounded-md p-5"><h3 className="font-semibold mb-3">{title}</h3>{rows.length ? rows.slice(0, 8).map(([k, n]) => <div key={k} className="flex justify-between text-sm py-1.5 border-b border-border last:border-0"><span className="truncate pr-3">{k}</span><span className="font-semibold">{n}</span></div>) : <p className="text-sm text-muted-foreground">No data yet.</p>}</div>;
  return <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{stats.map(([l, v]) => <div key={l} className="bg-background border border-border rounded-md p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="text-3xl font-semibold mt-1 text-primary">{v}</p></div>)}</div>
    <div className="bg-background border border-border rounded-md p-5"><h3 className="font-semibold mb-4">Daily views (last 14 days)</h3><div className="flex items-end gap-1.5 h-40">{perDay.map((n, i) => <div key={days[i]} className="flex-1 flex flex-col items-center gap-1" title={`${days[i]}: ${n}`}><span className="text-[10px] text-muted-foreground">{n || ''}</span><div className="w-full bg-primary rounded-t-sm" style={{ height: `${(n / max) * 100}%`, minHeight: 2 }} /><span className="text-[10px] text-muted-foreground">{days[i].slice(8)}</span></div>)}</div></div>
    <div className="grid md:grid-cols-3 gap-4"><List title="Top pages" rows={count(v => v.path)} /><List title="Devices" rows={count(v => v.device || 'unknown')} /><List title="Coming from" rows={count(v => { try { return v.referrer ? new URL(v.referrer).hostname : 'Direct / search'; } catch { return 'Other'; } })} /></div>
  </div>;
}
