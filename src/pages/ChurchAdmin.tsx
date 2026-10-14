import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2, LogOut, Upload, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { defaults, photos, type ContentItem, type ContentData } from '@/data/church-content';
import type { Session } from '@supabase/supabase-js';

const kinds = ['slide', 'story', 'event', 'about', 'home'];
const templates: Record<string, ContentData> = {
  slide: { title: '', text: '', eyebrow: '', image: photos.group, alt: '', label: 'Learn more', href: '/about', caption: '', detail: '' },
  story: { title: '', text: '', body: '', image: photos.group, category: 'Field life', date: '' },
  event: { title: '', day: '', month: '', place: '' },
};
const fieldNames: Record<string, string> = { text: 'Summary', body: 'Full story', image: 'Photo', href: 'Button link', label: 'Button label', eyebrow: 'Small heading', alt: 'Photo description', secondaryImage: 'Second photo', aboutImage: 'Mission photo', faithImage: 'Faith invitation photo', worshipImage: 'Worship photo' };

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
    {checking ? <p className="p-12 text-center">Checking access…</p> : !session ? <main className="max-w-md mx-auto px-6 py-16"><h1 className="text-3xl font-semibold mb-8">Administrator sign in</h1><form onSubmit={login} className="space-y-5"><label className="block text-sm font-semibold">Email<input required type="email" autoComplete="username" className={`${inputClass} mt-2`} value={email} onChange={e=>setEmail(e.target.value)} /></label><label className="block text-sm font-semibold">Password<input required type="password" autoComplete="current-password" className={`${inputClass} mt-2`} value={password} onChange={e=>setPassword(e.target.value)} /></label><Button disabled={busy} className="w-full">Sign in</Button></form><Button variant="outline" className="w-full mt-4" disabled={busy} onClick={async()=>{setBusy(true); const result=await lovable.auth.signInWithOAuth('google',{redirect_uri:`${window.location.origin}/admin`}); if(result.error) setMessage(result.error.message);setBusy(false);}}>Continue with Google</Button><Button variant="link" className="mt-3 px-0" disabled={busy || !email} onClick={async()=>{setBusy(true);const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:`${window.location.origin}/admin`}});setMessage(error?.message ?? 'Check your email for a sign-in link.');setBusy(false);}}>Email me a sign-in link</Button><p role="status" className="text-sm mt-5">{message}</p></main> : !allowed ? <main className="max-w-xl mx-auto p-12"><h1 className="text-3xl font-semibold">Administrator access required</h1><p className="mt-4">This account is not authorised to manage the church website.</p><p role="status">{message}</p></main> : <main className="max-w-7xl mx-auto p-5 md:p-8"><h1 className="text-3xl font-semibold">Website content</h1><p role="status" className="my-4 min-h-6 text-sm">{message}</p>{!items.length ? <Button disabled={busy} onClick={initialise}><Plus />Set up current website content</Button> : <><div className="flex flex-wrap gap-2 border-b border-border pb-4 mb-6" role="tablist">{kinds.map(value=><Button key={value} role="tab" aria-selected={kind===value} variant={kind===value?'default':'outline'} onClick={()=>{setKind(value);setSelected(null);}}>{({slide:'Hero slides',story:'News stories',event:'Events',about:'About page',home:'Homepage'})[value]}</Button>)}</div><div className="grid md:grid-cols-[280px_1fr] gap-8"><aside><div className="space-y-2">{items.filter(item=>item.kind===kind).map(item=><Button key={item.id} variant={selected?.id===item.id?'secondary':'ghost'} className="w-full h-auto min-h-14 whitespace-normal text-left justify-start" onClick={()=>setSelected(item)}><span>{item.data.title || 'Homepage sections'}<span className="block text-xs text-muted-foreground mt-1">{item.published?'Published':'Draft'} · Order {item.position}</span></span></Button>)}</div>{templates[kind] && <Button className="mt-4" variant="outline" onClick={()=>setSelected({id:'',kind,data:{...templates[kind]},position:items.filter(i=>i.kind===kind).length,published:false})}><Plus />Add {kind}</Button>}</aside>{selected ? <form onSubmit={save} className="space-y-5 max-w-3xl"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold">{selected.id?'Edit':'New'} {kind}</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selected.published} onChange={e=>setSelected({...selected,published:e.target.checked})} />Published</label></div>{Object.entries(selected.data).map(([key,value])=><label key={key} className="block text-sm font-semibold">{fieldNames[key] || key.replace(/([A-Z])/g,' $1').replace(/^./,v=>v.toUpperCase())}{key.toLowerCase().includes('image') ? <div className="mt-2 space-y-3"><select aria-label={fieldNames[key] || key} className={inputClass} value={value.startsWith('storage:')?'uploaded':value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})}>{value.startsWith('storage:') && <option value="uploaded">Uploaded photo</option>}{Object.entries(photos).map(([name,url])=><option key={name} value={url}>{name}</option>)}</select><span className="flex items-center gap-2 font-normal"><Upload className="w-4 h-4" /><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>upload(e.target.files?.[0],key)} /></span></div> : ['text','body','mission','aboutText','faithText','givingText'].includes(key) ? <textarea className={`${inputClass} mt-2`} rows={key==='body'?8:3} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})} /> : <input className={`${inputClass} mt-2`} value={value} onChange={e=>setSelected({...selected,data:{...selected.data,[key]:e.target.value}})} />}</label>)}<label className="block text-sm font-semibold">Order<input type="number" min="0" className={`${inputClass} mt-2`} value={selected.position} onChange={e=>setSelected({...selected,position:Number(e.target.value)})} /></label><div className="flex justify-between gap-3"><Button disabled={busy} type="submit"><Save />{busy?'Saving…':'Save content'}</Button>{selected.id && <Button type="button" variant="destructive" disabled={busy} onClick={remove}><Trash2 />Delete</Button>}</div></form> : <p className="text-muted-foreground py-8">Select an item to edit.</p>}</div></>}</main>}
  </div>;
}