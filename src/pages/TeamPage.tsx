import SiteFooter from '@/components/church/SiteFooter';
import { useState } from 'react';
import { Facebook, Instagram, Mail, Phone, Twitter, Youtube, RotateCcw, ArrowUpRight } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang, type ContentData } from '@/data/church-content';

function Socials({ data }: { data: ContentData }) {
  const list = [
    { key: 'facebook', icon: Facebook, label: 'Facebook' }, { key: 'instagram', icon: Instagram, label: 'Instagram' },
    { key: 'x', icon: Twitter, label: 'X' }, { key: 'youtube', icon: Youtube, label: 'YouTube' },
  ].filter((item) => /^https:\/\//.test(data[item.key] || ''));
  return <div className="flex gap-2">{list.map(({ key, icon: Icon, label }) => <a key={key} href={data[key]} target="_blank" rel="noopener noreferrer" aria-label={`${data.title} on ${label}`} onClick={(e) => e.stopPropagation()} className="w-9 h-9 grid place-items-center rounded-full border border-current/30 hover:bg-accent hover:text-accent-foreground"><Icon className="w-4 h-4" /></a>)}</div>;
}

function LeaderCard({ data, prominent }: { data: ContentData; prominent: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const { t } = useLang();
  return <article className={`flip-card min-w-0 ${flipped ? 'md:col-span-2 lg:col-span-full' : ''}`}>
    <div className={`flip-inner grid text-left ${flipped ? 'is-flipped' : ''}`}>
      <div aria-hidden={flipped} className="flip-face col-start-1 row-start-1 rounded-md overflow-hidden border border-border bg-card">
        <Button type="button" variant="ghost" aria-expanded={flipped} aria-label={`${t('Maelezo ya', 'Details for')} ${data.title}`} onClick={() => setFlipped(true)} className="group block h-auto w-full whitespace-normal p-0 text-left hover:bg-card rounded-none">
          <img src={data.image} alt={data.title} loading="lazy" className={`w-full object-cover object-top ${prominent ? 'h-[380px]' : 'h-[300px]'}`} />
          <span className="flex items-center justify-between gap-4 p-5"><span className="min-w-0"><span className="block text-lg font-semibold break-words">{data.title}</span><span className="block text-sm text-primary mt-1 break-words">{data.position}</span></span><ArrowUpRight className="w-5 h-5 shrink-0 text-primary" /></span>
        </Button>
      </div>
      <div aria-hidden={!flipped} className="flip-face flip-back col-start-1 row-start-1 rounded-md overflow-hidden bg-ocean text-primary-foreground grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-w-0"><img src={data.image2 || data.image} alt={data.title} loading="lazy" className="w-full h-72 md:h-full md:min-h-[420px] object-cover object-top" /><div className="p-6 sm:p-8 flex flex-col min-w-0">
        <div className="flex justify-between items-start gap-4"><div className="min-w-0"><p className="text-accent text-sm font-semibold break-words">{data.position}</p><h2 className="text-2xl font-semibold mt-2 break-words">{data.title}</h2></div><Button type="button" variant="ghost" size="icon" className="shrink-0 text-primary-foreground hover:bg-primary-foreground/10" aria-label={`${t('Funga maelezo ya', 'Close details for')} ${data.title}`} onClick={() => setFlipped(false)}><RotateCcw /></Button></div>
        <p className="story-copy text-base leading-relaxed mt-6 whitespace-pre-line break-words [overflow-wrap:anywhere] max-w-prose">{data.bio || t('Maelezo yatapatikana hivi karibuni.', 'Profile details coming soon.')}</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm mt-6 break-all">{data.email && <a href={`mailto:${data.email}`} className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0 text-accent" />{data.email}</a>}{data.phone && <a href={`tel:${data.phone}`} className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0 text-accent" />{data.phone}</a>}</div>
        <div className="mt-5"><Socials data={data} /></div>
      </div></div>
    </div>
  </article>;
}

export default function TeamPage() {
  const leaders = useChurchContent().byKind('leader');
  const { t } = useLang();
  const top = leaders.filter(item => item.data.featured === 'yes');
  const other = leaders.filter(item => item.data.featured !== 'yes');
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-7xl mx-auto px-6 py-14"><p className="text-primary text-xs font-semibold mb-3">{t('UONGOZI WA HUDUMA', 'SERVANT LEADERSHIP')}</p><h1 className="text-4xl font-semibold">{t('Viongozi wa ECF', 'Our ECF leaders')}</h1>
      {top.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold mb-6">{t('Uongozi mkuu', 'Top leadership')}</h2><div className="grid md:grid-cols-2 lg:grid-cols-3 items-start gap-6">{top.map(item => <LeaderCard key={item.id} data={item.data} prominent />)}</div></section>}
      {other.length > 0 && <section className="mt-12">{top.length > 0 && <h2 className="text-2xl font-semibold mb-6">{t('Viongozi wa huduma', 'Ministry leadership')}</h2>}<div className="grid md:grid-cols-2 lg:grid-cols-3 items-start gap-x-4 gap-y-10">{other.map(item => <LeaderCard key={item.id} data={item.data} prominent={false} />)}</div></section>}
      {!leaders.length && <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">{t('Taarifa za viongozi zitaonekana zikiongezwa na msimamizi.', 'Leader profiles will appear here once added by the website administrator.')}</p>}
    </main><SiteFooter />
  </div>;
}
