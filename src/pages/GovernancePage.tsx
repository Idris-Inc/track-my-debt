import SocialLinks from '@/components/church/SocialLinks';
import { Link, useParams } from 'react-router-dom';
import ChurchHeader from '@/components/church/ChurchHeader';
import ScrollRow from '@/components/church/ScrollRow';
import SiteFooter from '@/components/church/SiteFooter';
import { Button } from '@/components/ui/button';
import { officeLeaders, useChurchContent, useLang } from '@/data/church-content';
import { ArrowRight, ChevronRight, UserRound } from 'lucide-react';

export default function GovernancePage() {
  const { slug } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const office = byKind('governance').find(i => i.data.slug === slug);
  const leaders = office ? officeLeaders(office, byKind('leader')) : [];
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-6xl mx-auto px-6 py-8 md:py-10">
    <nav aria-label={t('Njia ya ukurasa', 'Breadcrumb')} className="flex flex-wrap items-center gap-2 text-xs uppercase text-muted-foreground"><Link to="/" className="font-semibold hover:text-primary">{t('Mwanzo', 'Home')}</Link><ChevronRight className="w-3.5 h-3.5" /><Link to="/about" className="font-semibold hover:text-primary">{t('Kuhusu', 'About')}</Link><ChevronRight className="w-3.5 h-3.5" /><Link to="/team" className="font-semibold hover:text-primary">{t('Uongozi', 'Governance')}</Link>{office && <><ChevronRight className="w-3.5 h-3.5" /><span aria-current="page">{office.data.title}</span></>}</nav>
    {office ? <>{office.data.image ? <section className="relative mt-8 h-72 md:h-96 overflow-hidden bg-primary"><img src={office.data.image} alt={office.data.title} className="absolute inset-0 w-full h-full object-cover object-[center_20%]" /><div className="absolute inset-0 hero-shade" /><div className="absolute inset-x-0 bottom-0 p-6 md:p-10 text-primary-foreground"><h1 className="text-3xl md:text-4xl font-semibold break-words">{office.data.title}</h1></div></section> : <h1 className="text-4xl font-semibold mt-10 mb-7">{office.data.title}</h1>}
      {office.data.text && <p className="story-copy leading-relaxed text-muted-foreground mt-6">{office.data.text}</p>}
      <section className="mt-14"><h2 className="text-3xl font-semibold mb-8">{office.data.serveTitle || t('Jinsi tunavyohudumu', 'How we serve')}</h2><div className="space-y-8 max-w-4xl">{[['roleTitle','roleText'],['aboutTitle','aboutText'],['functionsTitle','functionsText']].map(([title, text]) => office.data[text] && <article key={text} className="border-l border-border pl-6"><h3 className="text-xl font-semibold">{office.data[title]}</h3><div className="story-copy whitespace-pre-line mt-4">{office.data[text]}</div></article>)}</div></section>
      {office.data.body && <div className="story-copy whitespace-pre-line mt-10">{office.data.body}</div>}
      {leaders.length > 0 && <section className="mt-14" aria-label={office.data.teamTitle || t('Viongozi wa ofisi', 'Office leadership')}><h2 className="text-3xl font-semibold mb-8">{office.data.teamTitle || t('Viongozi wa ofisi', 'Office leadership')}</h2><ScrollRow label={office.data.teamTitle || t('Viongozi wa ofisi', 'Office leadership')} gap="gap-6"><div className="contents">{leaders.map(l => <article key={l.id} className="w-52 sm:w-64 shrink-0 snap-start">{l.data.image ? <img src={l.data.image} alt={l.data.title} className="w-full h-auto object-contain" /> : <div className="w-full aspect-[3/4] bg-secondary text-primary grid place-items-center"><UserRound className="w-14 h-14" aria-hidden="true" /></div>}<h3 className="text-base font-bold mt-4 break-words">{l.data.title}</h3><p className="text-sm text-muted-foreground mt-1 break-words">{l.data.position}</p>{l.data.bio && <p className="story-copy text-sm leading-relaxed mt-3 whitespace-pre-line break-words line-clamp-6">{l.data.bio}</p>}<div className="mt-4"><SocialLinks data={l.data} /></div></article>)}</div></ScrollRow></section>}
      <Button asChild variant="outline" className="mt-10"><Link to="/contacts">{t('Wasiliana nasi', 'Contact us')}<ArrowRight /></Link></Button>
    </> : <p className="mt-8">{loading ? t('Inapakia…', 'Loading…') : t('Ukurasa haukupatikana', 'Page not found')}</p>}
  </main><SiteFooter /></div>;
}