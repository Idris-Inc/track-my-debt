import { Link, useParams } from 'react-router-dom';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang } from '@/data/church-content';
import { ArrowRight } from 'lucide-react';

export default function GovernancePage() {
  const { slug } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const office = byKind('governance').find(i => i.data.slug === slug);
  const leaders = byKind('leader').filter(i => i.data.office === office?.id || i.data.office === slug);
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-6xl mx-auto px-6 py-14">
    <Link to="/team" className="text-primary text-sm">← {t('Uongozi', 'Governance')}</Link>
    {office ? <><p className="text-accent text-sm font-semibold mt-8">{office.data.eyebrow}</p><h1 className="text-4xl font-semibold mt-3">{office.data.title}</h1><p className="story-copy text-lg mt-6 text-muted-foreground">{office.data.text}</p>{office.data.image && <img src={office.data.image} alt={office.data.title} className="w-full aspect-[16/7] object-cover mt-8" />}
      {leaders.length > 0 && <section className="mt-12"><h2 className="text-2xl font-semibold mb-6">{office.data.teamTitle || t('Viongozi wa ofisi', 'Office leadership')}</h2><div className="resource-card-grid">{leaders.map(l => <article key={l.id} className="resource-card">{l.data.image && <img src={l.data.image} alt={l.data.title} className="w-full aspect-[10/7] object-cover object-top" />}<div className="resource-card-body"><h3 className="text-xl font-semibold">{l.data.title}</h3><p className="mt-2 text-primary">{l.data.position}</p><p className="story-copy mt-3 text-sm whitespace-pre-line">{l.data.bio}</p></div></article>)}</div></section>}
      <section className="mt-14"><h2 className="text-3xl font-semibold mb-8">{office.data.serveTitle || t('Jinsi tunavyohudumu', 'How we serve')}</h2><div className="space-y-8 max-w-4xl">{[['roleTitle','roleText'],['aboutTitle','aboutText'],['functionsTitle','functionsText']].map(([title, text]) => office.data[text] && <article key={text} className="border-l border-border pl-6"><h3 className="text-xl font-semibold">{office.data[title]}</h3><div className="story-copy whitespace-pre-line mt-4">{office.data[text]}</div></article>)}</div></section>
      {office.data.body && <div className="story-copy whitespace-pre-line mt-10">{office.data.body}</div>}
      <Button asChild variant="outline" className="mt-10"><Link to="/contacts">{t('Wasiliana nasi', 'Contact us')}<ArrowRight /></Link></Button>
    </> : <p className="mt-8">{loading ? t('Inapakia…', 'Loading…') : t('Ukurasa haukupatikana', 'Page not found')}</p>}
  </main><SiteFooter /></div>;
}