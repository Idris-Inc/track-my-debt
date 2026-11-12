import SiteFooter from '@/components/church/SiteFooter';
import { ArrowRight, MapPin, CalendarDays, Search } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang, safeLink } from '@/data/church-content';
import RegistrationLink from '@/components/church/RegistrationLink';

export default function NewsPage() {
  const { id } = useParams();
  const { hash, pathname } = useLocation();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const stories = byKind('story');
  const events = byKind('event');
  const categories = [...new Set(stories.map(s => s.data.category).filter(Boolean))];
  const filtered = stories.filter(s => (!category || s.data.category === category) && `${s.data.title} ${s.data.text}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { if (!loading) { const timer = setTimeout(() => document.getElementById(pathname === '/events' ? 'events' : hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 100); return () => clearTimeout(timer); } }, [hash, pathname, loading]);
  if (id) {
    const isEvent = pathname.startsWith('/events/');
    const item = (isEvent ? events : stories).find(s => s.id === id);
    return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-4xl mx-auto px-6 py-14"><Link to={isEvent ? '/news#events' : '/news'} className="text-primary text-sm">← {isEvent ? t('Matukio yote', 'All Events') : t('Habari zote', 'All news')}</Link>{item ? <article><p className="text-muted-foreground text-sm mt-8">{isEvent ? `${item.data.day || ''} ${item.data.month || ''} ${item.data.date || ''}` : `${item.data.category || ''} ${item.data.date || ''}`}</p><h1 className="text-3xl md:text-5xl font-semibold mt-4 leading-tight">{item.data.title}</h1>{item.data.image && <img src={item.data.image} alt={item.data.title} className="w-full aspect-[3/2] object-contain bg-secondary mt-8" />}{isEvent && item.data.place && <p className="flex gap-2 mt-6 text-primary"><MapPin className="w-5 h-5 shrink-0" />{item.data.place}{item.data.time && ` · ${item.data.time}`}</p>}<p className="story-copy text-xl mt-8 leading-relaxed">{item.data.text}</p><div className="story-copy whitespace-pre-line mt-6 leading-loose">{item.data.body}</div>{isEvent && item.data.href && <Button asChild className="mt-8"><a href={safeLink(item.data.href)} target="_blank" rel="noopener noreferrer">{item.data.label || t('Maelezo zaidi', 'More details')}<ArrowRight /></a></Button>}{isEvent && <RegistrationLink event={item} />}</article> : <p className="py-12">{loading ? t('Inapakia habari…', 'Loading story…') : t('Habari hii haipatikani.', 'This story is not available.')}</p>}</main><SiteFooter /></div>;
  }
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main>
    <section className="news-resources max-w-6xl mx-auto px-6 md:px-8 py-12">
      <div className="pb-5"><p className="text-accent text-sm font-semibold">East-Coastal Tanzania Field</p><h1 className="text-4xl md:text-5xl font-semibold mt-3">{t('Habari na Matukio', 'News & Events')}</h1><p className="story-copy text-muted-foreground mt-4 max-w-2xl">{t('Simulizi za ibada, huduma na ukuaji kutoka makanisa na jamii kote East-Coastal Tanzania Field.', 'Stories of worship, service and growth from churches and communities throughout East-Coastal Tanzania Field.')}</p></div>
      <div className="flex flex-wrap justify-between gap-5 py-6"><div className="flex flex-wrap gap-2"><Button variant={!category ? 'default' : 'ghost'} onClick={() => setCategory('')}>{t('Habari zote', 'All news')}</Button>{categories.map(c => <Button key={c} variant={category === c ? 'default' : 'ghost'} onClick={() => setCategory(c)}>{c}</Button>)}<Button asChild variant="outline"><a href="#events"><CalendarDays />{t('Matukio', 'Events')}</a></Button></div><label className="flex items-center gap-2 border-b border-border"><Search className="w-4 h-4 text-muted-foreground" /><input value={query} onChange={e => setQuery(e.target.value)} aria-label={t('Tafuta habari', 'Search news')} placeholder={t('Tafuta habari', 'Search news')} className="bg-background py-2 outline-none w-48" /></label></div>
      {filtered.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 mt-5">{filtered.map(story => <article key={story.id} className="flex flex-col min-w-0"><Link to={`/news/${story.id}`} className="block overflow-hidden group">{story.data.image && <img src={story.data.image} alt={story.data.title} className="w-full aspect-[10/7] object-contain bg-secondary transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />}</Link><div className="border-l border-border px-4 pt-4 pb-5 flex-1"><p className="text-xs text-muted-foreground mb-2">{[story.data.category, story.data.date].filter(Boolean).join(' · ')}</p><h2 className="text-xl font-semibold leading-snug"><Link to={`/news/${story.id}`} className="hover:text-primary">{story.data.title}</Link></h2>{story.data.text && <p className="story-copy text-sm text-muted-foreground mt-3">{story.data.text}</p>}<Button asChild variant="outline" size="sm" className="mt-5 rounded-full border-primary text-primary text-xs"><Link to={`/news/${story.id}`}>{t('Maelezo zaidi', 'More details')}<ArrowRight /></Link></Button></div></article>)}</div> : <p className="py-12 text-muted-foreground">{t('Hakuna kilichopatikana.', 'No matches found.')}</p>}
    </section>
    <section id="events" className="section-anchor bg-secondary py-14"><div className="max-w-7xl mx-auto px-6 md:px-8"><h2 className="text-3xl font-semibold mb-8">{t('Matukio yajayo', 'Upcoming events')}</h2><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">{events.map(event => <article key={event.id}><Link to={`/events/${event.id}`} className="group block">{event.data.image && <img src={event.data.image} alt={event.data.title} className="w-full aspect-[16/9] object-contain bg-secondary" />}<div className="flex gap-5 py-6 border-b border-border"><div className="shrink-0 text-primary text-center"><span className="block text-3xl font-semibold">{event.data.day}</span><span className="text-xs">{event.data.month}</span></div><div><h3 className="text-xl font-semibold group-hover:underline">{event.data.title}</h3><p className="text-sm text-muted-foreground mt-2">{event.data.place}</p><p className="text-sm text-primary mt-4 inline-flex gap-2 items-center">{t('Maelezo ya tukio', 'Event details')}<ArrowRight className="w-4 h-4" /></p></div></div></Link></article>)}</div>{!events.length && <p>{t('Hakuna matukio kwa sasa.', 'No upcoming events right now.')}</p>}</div></section>
  </main><SiteFooter /></div>;
}
