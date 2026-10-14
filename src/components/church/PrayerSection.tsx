import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Hand, Heart, Megaphone, Quote, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { safeLink, useLang, type ContentData } from '@/data/church-content';

type WallItem = { id: string; kind: string; message: string; display_name: string | null; prayed_count: number };

export default function PrayerSection({ content }: { content?: ContentData }) {
  const client = useQueryClient();
  const { t } = useLang();
  const { data: wall = [] } = useQuery({ queryKey: ['prayer-wall'], queryFn: async () => {
    const { data, error } = await supabase.rpc('prayer_wall'); if (error) throw error; return data as WallItem[];
  } });
  const [form, setForm] = useState({ name: '', email: '', kind: 'prayer', message: '', keep_private: true });
  const [status, setStatus] = useState(''); const [busy, setBusy] = useState(false);
  const [prayed, setPrayed] = useState<string[]>([]);
  const praise = wall.filter((w) => w.kind === 'praise').slice(0, 1);
  const prayers = wall.filter((w) => w.kind !== 'praise').slice(0, 2);
  const verses = (content?.verses || '').split('\n').filter(Boolean).map((line) => line.split('|').map((s) => s.trim()));
  const hours = (content?.prayerHours || '').split('|').map((s) => s.trim()).filter(Boolean);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const message = form.message.trim();
    if (message.length < 3 || message.length > 1000) { setStatus('Please write between 3 and 1000 characters.'); return; }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setStatus('Please enter a valid email or leave it empty.'); return; }
    setBusy(true);
    const { error } = await supabase.from('prayer_requests').insert({ name: form.name.trim().slice(0, 100) || null, email: form.email.trim() || null, kind: form.kind, message, keep_private: form.keep_private });
    setBusy(false);
    if (error) setStatus('Sorry, your request could not be sent. Please try again.');
    else { setStatus(t('Asante. Timu yetu ya maombi italipitia ombi lako.', 'Thank you. Our prayer team will review your request.')); setForm({ ...form, message: '' }); }
  }
  async function pray(id: string) {
    if (prayed.includes(id)) return;
    setPrayed((p) => [...p, id]);
    await supabase.rpc('pray_for', { _id: id });
    client.invalidateQueries({ queryKey: ['prayer-wall'] });
  }
  const input = 'w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring';
  const label = 'block text-[11px] font-bold tracking-wide uppercase';

  return <section id="prayer" className="section-anchor bg-secondary/60 py-16 md:py-20" aria-labelledby="prayer-heading">
    <div className="max-w-5xl mx-auto px-6">
      <div className="text-center max-w-2xl mx-auto"><p className="text-accent text-xs font-bold tracking-widest">{t('UTUNZAJI NA JAMII', 'CARE & COMMUNITY')}</p><h2 id="prayer-heading" className="text-3xl md:text-5xl font-semibold mt-3">{content?.title}</h2><p className="text-primary text-lg md:text-xl font-semibold mt-3">{content?.subtitle}</p><p className="text-sm text-muted-foreground mt-4 leading-relaxed">{content?.text}</p></div>
      <div className="grid md:grid-cols-2 gap-8 mt-12 items-start">
        <div className="space-y-4">
          <h3 className="flex items-center gap-3 font-bold"><span className="w-8 h-8 rounded-full bg-accent/25 grid place-items-center"><Megaphone className="w-4 h-4 text-accent" /></span>{t('SHUHUDA ZA SIFA', 'PRAISE REPORTS')}</h3>
          {(praise.length ? praise : [{ id: '', message: 'Share how God has answered your prayers.', display_name: null, prayed_count: 0, kind: 'praise' }]).map((p) => <article key={p.id || 'empty'} className="relative bg-background border border-border rounded-xl p-6 shadow-sm"><Quote className="absolute right-5 top-4 w-8 h-8 text-muted-foreground/30" /><p className="story-copy italic text-muted-foreground pr-10">{p.message}</p><div className="flex items-center justify-between mt-5 pt-4 border-t border-border text-xs"><span className="font-semibold">— {p.display_name || t('Imeshirikiwa kwa shukrani', 'Shared with gratitude')}</span>{p.id && <button type="button" onClick={() => pray(p.id)} className="rounded-full bg-primary/10 text-primary px-3 py-1 font-semibold">{t('Sema amina', 'Say amen')} {p.prayed_count}</button>}</div></article>)}
          <article className="relative overflow-hidden rounded-xl text-primary-foreground shadow-lg"><img src={content?.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-ocean opacity-90" />
            <div className="relative p-6"><span className="w-8 h-8 rounded-full bg-primary-foreground/15 grid place-items-center"><Heart className="w-4 h-4 text-accent" /></span><p className="text-[11px] font-bold tracking-widest mt-4">{t('AHADI YA KUSHIKILIA', 'A PROMISE TO HOLD ON TO')}</p><h4 className="text-xl font-semibold mt-2">{content?.promiseTitle}</h4>
              <ul className="mt-5 divide-y divide-primary-foreground/20 border-t border-primary-foreground/20">{verses.map(([quote, ref]) => <li key={quote} className="py-3"><p className="story-copy italic text-xs opacity-90">{quote}</p><p className="text-[11px] font-bold text-accent mt-1 uppercase">{ref}</p></li>)}</ul>
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-primary-foreground/20"><p className="text-xs"><span className="text-accent font-bold">{t('SAA ZA MAOMBI: ', 'PRAYER HOURS: ')}</span>{hours.join(' | ')}</p><Button asChild size="sm" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 text-xs font-bold"><a href={content?.joinLink ? safeLink(content.joinLink) : '#prayer-form'}>{t('JIUNGE NA MAOMBI', 'JOIN PRAYER HOUR')}<ArrowRight /></a></Button></div>
            </div></article>
        </div>
        <div className="space-y-4">
          <h3 className="flex items-center gap-3 font-bold"><span className="w-8 h-8 rounded-full bg-primary/10 grid place-items-center"><Hand className="w-4 h-4 text-primary" /></span>{t('KONA YA MAOMBI', 'PRAYER CORNER')}</h3>
          {(prayers.length ? prayers : [{ id: '', message: 'Let us continue to pray for our churches and communities along the coast.', display_name: null, prayed_count: 0, kind: 'prayer' }]).map((p) => <article key={p.id || 'empty'} className="bg-ocean text-primary-foreground rounded-xl p-6 shadow-lg"><p className="text-sm leading-relaxed">{p.message}</p><div className="flex items-center justify-between mt-5 pt-4 border-t border-primary-foreground/20"><span className="text-[11px] font-bold tracking-widest opacity-75">{p.display_name ? p.display_name.toUpperCase() : t('IMESHIRIKIWA KWA UPENDO', 'SHARED WITH CARE')}</span>{p.id && <button type="button" disabled={prayed.includes(p.id)} onClick={() => pray(p.id)} className="rounded-full bg-accent text-accent-foreground px-3 py-1.5 text-xs font-bold flex items-center gap-1.5"><Heart className="w-3 h-3" />{t('Nimeomba', 'I prayed')} {p.prayed_count}</button>}</div></article>)}
          <form id="prayer-form" onSubmit={submit} className="bg-background border border-border rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex gap-3 items-start"><span className="w-10 h-10 shrink-0 rounded-full bg-primary/10 grid place-items-center"><Sparkles className="w-4 h-4 text-primary" /></span><div><p className="text-[11px] font-bold tracking-widest text-accent">{t('HAUKO PEKE YAKO', 'YOU ARE NOT ALONE')}</p><h4 className="font-semibold text-lg">{t('Shiriki ombi, sifa au ombi la kutembelewa', 'Share a prayer, praise, or visitation request')}</h4></div></div>
            <div className="grid sm:grid-cols-2 gap-3"><label className={label}>{t('Jina', 'Name')} <span className="font-normal normal-case text-muted-foreground">{t('(si lazima)', '(optional)')}</span><input className={`${input} mt-1.5`} maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className={label}>{t('Barua pepe', 'Email')} <span className="font-normal normal-case text-muted-foreground">{t('(si lazima)', '(optional)')}</span><input type="email" maxLength={255} className={`${input} mt-1.5`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label></div>
            <label className={label}>{t('Ninashiriki *', 'I am sharing *')}<select className={`${input} mt-1.5`} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="prayer">{t('Ombi la maombi', 'A prayer request')}</option><option value="praise">{t('Ushuhuda wa sifa', 'A praise report')}</option><option value="visitation">{t('Ombi la kutembelewa', 'A visitation request')}</option></select></label>
            <label className={label}>{t('Ujumbe wako *', 'Your message *')}<textarea required maxLength={1000} rows={4} placeholder={t('Tukuombee nini?', 'How can we pray for you?')} className={`${input} mt-1.5 normal-case font-normal`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={form.keep_private} onChange={(e) => setForm({ ...form, keep_private: e.target.checked })} />{t('Usionyeshe jina langu', 'Keep my name private')}</label>
            <p className="text-xs text-muted-foreground">{t('Kila ombi hukaguliwa kwanza na timu ya maombi kabla ya kuonyeshwa.', 'Every submission is first reviewed by our prayer team before it can be shared on the prayer wall.')}</p>
            <p role="status" className="text-sm text-primary min-h-5">{status}</p>
            <div className="text-center"><Button disabled={busy} className="rounded-md font-bold">{busy ? t('INATUMA…', 'SENDING…') : t('TUMA OMBI', 'SHARE REQUEST')}<ArrowRight /></Button></div>
          </form>
        </div>
      </div>
    </div>
  </section>;
}
