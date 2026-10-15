import { CalendarDays, Clock, ExternalLink, MapPin, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { useChurchContent, useLang, safeLink } from '@/data/church-content';

export function embedUrl(link: string) {
  if (!/^https:\/\//.test(link)) return '';
  const yt = link.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1`;
  const channel = link.match(/youtube\.com\/channel\/([\w-]+)/);
  if (channel) return `https://www.youtube.com/embed/live_stream?channel=${channel[1]}`;
  if (/facebook\.com/.test(link)) return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(link)}&show_text=false`;
  return '';
}

export default function LivePage() {
  const { byKind } = useChurchContent();
  const { t, lang } = useLang();
  const live = byKind('live')[0]?.data ?? {};
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = byKind('stream').filter((s) => (s.data.date || '') >= today).sort((a, b) => `${a.data.date}${a.data.time}`.localeCompare(`${b.data.date}${b.data.time}`));
  const next = upcoming[0]?.data;
  const fmt = (d: string) => { const v = new Date(`${d}T00:00:00`); return isNaN(v.getTime()) ? d : v.toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  const src = embedUrl(live.streamLink || '');
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-5xl mx-auto px-6 py-12">
      <p className="text-xs font-semibold flex items-center gap-2 text-primary">{live.isLive === 'yes' ? <><span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />{t('MUBASHARA SASA', 'LIVE NOW')}</> : <><Radio className="w-4 h-4" />{t('IBADA MTANDAONI', 'WORSHIP ONLINE')}</>}</p>
      <h1 className="text-3xl md:text-4xl font-semibold mt-3">{live.title}</h1>
      <p className="story-copy text-muted-foreground mt-3">{live.text}</p>
      <div className="mt-8 aspect-video bg-ocean rounded-md overflow-hidden grid place-items-center">
        {src ? <iframe src={src} title={live.title} className="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <div className="relative w-full h-full grid place-items-center text-primary-foreground p-6 text-center">{next?.image && <><img src={next.image} alt="" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" /></>}<div className="relative">{next ? <><p className="text-accent text-xs font-semibold">{t('MATANGAZO YAJAYO', 'NEXT BROADCAST')}</p><p className="text-2xl font-semibold mt-3">{next.title}</p><p className="mt-3 opacity-85">{fmt(next.date)}{next.time && ` · ${next.time}`}</p>{next.place && <p className="mt-1 opacity-85">{next.place}</p>}</> : <p>{t('Hakuna matangazo kwa sasa. Ratiba itaonekana hapa.', 'No broadcast right now. The schedule will appear here.')}</p>}</div></div>}
      </div>
      {/^https:\/\//.test(live.streamLink || '') && <Button asChild variant="outline" className="mt-5"><a href={live.streamLink} target="_blank" rel="noopener noreferrer">{t('Fungua kwenye tovuti ya matangazo', 'Open on the streaming site')}<ExternalLink /></a></Button>}
      <section className="mt-14" aria-labelledby="schedule-heading"><h2 id="schedule-heading" className="text-2xl font-semibold">{live.scheduleTitle}</h2>
        {upcoming.length ? <ul className="mt-6 divide-y divide-border border-y border-border">{upcoming.map(({ id, data }) => <li key={id} className="py-5 grid sm:grid-cols-[auto_1fr_auto] gap-4 items-center">{data.image ? <img src={data.image} alt="" loading="lazy" className="w-full sm:w-40 aspect-video object-cover rounded-sm" /> : <div className="hidden sm:block w-40" />}<div><p className="font-semibold">{data.title}</p><p className="text-sm text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-1"><span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{fmt(data.date)}</span>{data.time && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{data.time}</span>}{data.place && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{data.place}</span>}</p>{data.platform && <p className="text-xs text-primary mt-1">{data.platform}</p>}</div>{/^https:\/\//.test(data.link || '') && <Button asChild variant="outline" size="sm"><a href={safeLink(data.link)} target="_blank" rel="noopener noreferrer">{t('Tazama hapa', 'Watch here')}<ExternalLink /></a></Button>}</li>)}</ul> : <p className="mt-4 text-muted-foreground">{t('Hakuna matangazo yaliyopangwa kwa sasa.', 'No broadcasts are scheduled yet.')}</p>}
      </section>
    </main><SiteFooter /></div>;
}
