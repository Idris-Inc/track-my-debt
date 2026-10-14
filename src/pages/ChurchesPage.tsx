import SiteFooter from '@/components/church/SiteFooter';
import { useState } from 'react';
import { Clock, MapPin, Search, User, ExternalLink } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { useChurchContent, useLang } from '@/data/church-content';

export default function ChurchesPage() {
  const churches = useChurchContent().byKind('church');
  const [query, setQuery] = useState('');
  const { t } = useLang();
  const shown = churches.filter((c) => `${c.data.title} ${c.data.district} ${c.data.location} ${c.data.pastor}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-7xl mx-auto px-6 py-14"><p className="text-primary text-xs font-semibold mb-3">{t('PATA JUMUIYA YAKO', 'FIND YOUR COMMUNITY')}</p><h1 className="text-4xl font-semibold">{t('Makanisa ya ECF', 'Churches in ECF')}</h1>
      <div className="relative mt-8 max-w-xl"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><input type="search" aria-label={t('Tafuta makanisa', 'Search churches')} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Tafuta kwa kanisa, mtaa, mchungaji au mji…', 'Search by church, district, pastor or town…')} className="w-full h-12 rounded-sm border border-border bg-background pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-ring" /></div>
      {shown.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">{shown.map(({ id, data }) => <article key={id} className="border border-border rounded-md overflow-hidden bg-card">
        {data.image && <img src={data.image} alt={data.title} loading="lazy" className="w-full aspect-[16/9] object-cover" />}
        <div className="p-5"><p className="text-xs text-primary font-semibold">{data.district}</p><h2 className="text-lg font-semibold mt-1">{data.title}</h2>
          <p className="text-sm text-muted-foreground mt-3 flex gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5" />{data.location}</p>
          {data.worshipTime && <p className="text-sm text-muted-foreground mt-2 flex gap-2"><Clock className="w-4 h-4 shrink-0 mt-0.5" />{data.worshipTime}</p>}
          <div className="flex items-center gap-3 mt-5 pt-4 border-t border-border">{data.pastorImage ? <img src={data.pastorImage} alt={data.pastor} className="w-12 h-12 rounded-full object-cover" /> : <span className="w-12 h-12 rounded-full bg-secondary grid place-items-center"><User className="w-5 h-5 text-primary" /></span>}<div><p className="text-sm font-semibold">{data.pastor || t('Mchungaji atatangazwa', 'Pastor to be announced')}</p><p className="text-xs text-muted-foreground">{t('Mchungaji wa mtaa', 'District pastor')}</p></div></div>
          {/^https:\/\//.test(data.mapLink || '') && <a href={data.mapLink} target="_blank" rel="noopener noreferrer" className="text-sm text-primary mt-4 inline-flex items-center gap-1 hover:underline">{t('Fungua ramani', 'Open in maps')}<ExternalLink className="w-3 h-3" /></a>}
        </div></article>)}</div> : <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">{churches.length ? t('Hakuna kanisa linalolingana na utafutaji wako.', 'No churches match your search.') : t('Makanisa yataonekana hapa yakiongezwa na msimamizi.', 'Churches will appear here once added by the website administrator.')}</p>}
    </main><SiteFooter />
  </div>;
}
