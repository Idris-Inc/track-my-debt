import SocialLinks from '@/components/church/SocialLinks';
import SiteFooter from '@/components/church/SiteFooter';
import { useState } from 'react';
import { Facebook, Instagram, Mail, Phone, Twitter, Youtube, RotateCcw, ArrowUpRight } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang, type ContentData } from '@/data/church-content';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function LeaderCard({ data, prominent }: { data: ContentData; prominent: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const { t } = useLang();
  return <article className={`flip-card min-w-0 ${flipped ? 'md:col-span-2 lg:col-span-full' : prominent ? 'lg:col-span-2 lg:max-w-lg' : ''}`}>
    <div className={`flip-inner grid text-left ${flipped ? 'is-flipped' : ''}`}>
      <div aria-hidden={flipped} className="flip-face resource-card col-start-1 row-start-1 overflow-hidden">
        <Button type="button" variant="ghost" aria-expanded={flipped} aria-label={`${t('Maelezo ya', 'Details for')} ${data.title}`} onClick={() => setFlipped(true)} className="group block h-auto w-full whitespace-normal p-0 text-left hover:bg-card rounded-none">
          <img src={data.image} alt={data.title} loading="lazy" className="block w-full aspect-[3/4] object-cover object-center bg-secondary" />
          <span className="resource-card-body flex items-center justify-between gap-4"><span className="min-w-0"><span className="block text-lg font-semibold break-words">{data.title}</span><span className="block text-sm text-primary mt-1 break-words">{data.position}</span></span><ArrowUpRight className="w-5 h-5 shrink-0 text-primary" /></span>
        </Button>
      </div>
      <div aria-hidden={!flipped} className="flip-face flip-back col-start-1 row-start-1 rounded-md overflow-hidden bg-ocean text-primary-foreground grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-w-0"><img src={data.image2 || data.image} alt={data.title} loading="lazy" className="block w-full aspect-[3/4] self-start object-cover object-center" /><div className="p-6 sm:p-8 flex flex-col min-w-0">
        <div className="flex justify-between items-start gap-4"><div className="min-w-0"><p className="text-accent text-sm font-semibold break-words">{data.position}</p><h2 className="text-2xl font-semibold mt-2 break-words">{data.title}</h2></div><Button type="button" variant="ghost" size="icon" className="shrink-0 text-primary-foreground hover:bg-primary-foreground/10" aria-label={`${t('Funga maelezo ya', 'Close details for')} ${data.title}`} onClick={() => setFlipped(false)}><RotateCcw /></Button></div>
        <p className="story-copy text-base leading-relaxed mt-6 whitespace-pre-line break-words [overflow-wrap:anywhere] max-w-prose">{data.bio || t('Maelezo yatapatikana hivi karibuni.', 'Profile details coming soon.')}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm mt-6 break-all">{data.email && <a href={`mailto:${data.email}`} className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0 text-accent" />{data.email}</a>}{data.phone && <a href={`tel:${data.phone}`} className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0 text-accent" />{data.phone}</a>}</div>
        <div className="mt-5"><SocialLinks data={data} /></div>
      </div></div>
    </div>
  </article>;
}

export default function TeamPage() {
  const { byKind } = useChurchContent();
  const leaders = byKind('leader');
  const groups = byKind('leadergroup');
  const keyOf = (g: { id: string; data: Record<string, string> }) => g.data.slug || g.id;
  const known = new Set(groups.map(keyOf));
  const fallback = groups.length ? keyOf(groups[groups.length - 1]) : 'no';
  const sections = groups.map(g => ({ g, list: leaders.filter(l => (known.has(l.data.featured) ? l.data.featured : fallback) === keyOf(g)) })).filter(s => s.list.length);
  const { t } = useLang();
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-7xl mx-auto px-6 py-14"><p className="text-primary text-xs font-semibold mb-3">{t('UONGOZI WA HUDUMA', 'SERVANT LEADERSHIP')}</p><h1 className="text-4xl font-semibold">{t('Uongozi', 'Governance')}</h1>
      <section className="resource-card-grid mt-10">{byKind('governance').map(office => <article key={office.id} className="resource-card">{office.data.image && <img src={office.data.image} alt={office.data.title} className="w-full aspect-[10/7] object-contain bg-secondary" />}<div className="resource-card-body"><h2>{office.data.title}</h2><p className="story-copy text-sm mt-3 text-muted-foreground">{office.data.text}</p><Button asChild variant="outline" className="mt-5"><Link to={`/about/leadership/${office.data.slug}`}>{t('Maelezo zaidi', 'More details')}<ArrowRight /></Link></Button></div></article>)}</section>
      {sections.map(({ g, list }, n) => <section key={g.id} className={n ? 'mt-12' : 'mt-10'}>{(sections.length > 1 || n === 0 && g.data.title) && <h2 className="text-2xl font-semibold mb-6">{g.data.title}</h2>}<div className="grid md:grid-cols-2 lg:grid-cols-3 items-start gap-6">{list.map(item => <LeaderCard key={item.id} data={item.data} prominent={n === 0 && keyOf(g) === 'yes'} />)}</div></section>)}
      {!groups.length && leaders.length > 0 && <div className="grid md:grid-cols-2 lg:grid-cols-3 items-start gap-6 mt-10">{leaders.map(item => <LeaderCard key={item.id} data={item.data} prominent={false} />)}</div>}
      {!leaders.length && <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">{t('Taarifa za viongozi zitaonekana zikiongezwa na msimamizi.', 'Leader profiles will appear here once added by the website administrator.')}</p>}
    </main><SiteFooter />
  </div>;
}
