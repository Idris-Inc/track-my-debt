import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SiteFooter from '@/components/church/SiteFooter';
import ChurchHeader from '@/components/church/ChurchHeader';
import { aboutNavigation, useChurchContent, useLang } from '@/data/church-content';
import { departmentDirectory } from '@/data/department-directory';

export default function AboutPage() {
  const { byKind } = useChurchContent();
  const about = byKind('about')[0]?.data ?? {};
  const { t } = useLang();
  const links = aboutNavigation(byKind('nav'));
  const directory = departmentDirectory(byKind('departmentcategory'), byKind('department'), byKind('ministry'), t('Nyingine', 'Other')).filter(group => group.entries.length);
  const values = [1, 2, 3, 4].filter(i => about[`value${i}Title`]);
  const stats = [1, 2, 3].filter(i => about[`stat${i}`]);
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-6xl mx-auto px-6 md:px-8 py-12">
    <p className="text-accent font-semibold text-sm">{t('Kuhusu ECF', 'About ECF')}</p><h1 className="text-4xl font-semibold mt-3">{about.title}</h1>
    <p className="story-copy text-lg text-muted-foreground mt-5 max-w-3xl">{about.text}</p>
    {about.image && <img src={about.image} alt={about.title} className="w-full aspect-[16/9] max-h-[480px] object-contain bg-secondary mt-8" />}
    {about.body && <p className="story-copy whitespace-pre-line mt-8 text-lg">{about.body}</p>}
    <section className="py-10 border-b border-border"><p className="text-sm text-accent font-semibold">{t('Utume wetu', 'Our mission')}</p><h2 className="text-2xl font-semibold mt-3">{about.mission}</h2>{about.missionText && <p className="story-copy mt-4 text-muted-foreground">{about.missionText}</p>}
      {stats.length > 0 && <dl className="grid sm:grid-cols-3 gap-8 mt-8">{stats.map(i => <div key={i}><dt className="text-3xl text-primary font-semibold">{about[`stat${i}`]}</dt><dd className="text-muted-foreground mt-2">{about[`stat${i}Label`]}</dd></div>)}</dl>}
    </section>
    <section className="pt-10"><p className="text-accent text-sm font-semibold">{about.valuesTitle}</p><h2 className="text-3xl font-semibold mt-3">{about.valuesText}</h2><div className="resource-card-grid mt-8">{values.map(i => <article className="resource-card" key={i}>{about[`value${i}Image`] && <img src={about[`value${i}Image`]} alt="" className="w-full aspect-[10/7] object-contain bg-secondary" />}<div className="resource-card-body"><h3 className="text-xl font-semibold">{about[`value${i}Title`]}</h3><p className="story-copy text-sm text-muted-foreground mt-3">{about[`value${i}Text`]}</p></div></article>)}</div></section>
    {directory.length > 0 && <section className="pt-10 border-t border-border mt-10"><p className="text-accent text-sm font-semibold">{t('Kutuhudumia', 'How we serve')}</p><h2 className="text-3xl font-semibold mt-3">{t('Idara na huduma', 'Departments & ministries')}</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">{directory.map(group => <div key={group.id}><h3 className="text-sm font-semibold text-muted-foreground mb-3">{group.title}</h3><ul className="space-y-1">{group.entries.map(entry => <li key={entry.id}><Link to={entry.href} className="group flex items-center gap-2 py-1 text-[15px] hover:text-primary"><ArrowRight className="w-4 h-4 shrink-0 text-accent transition-transform group-hover:translate-x-1" /><span className="group-hover:underline underline-offset-4">{entry.data.title}</span></Link></li>)}</ul></div>)}</div><Link to="/departments" className="inline-flex items-center gap-2 mt-8 text-primary font-semibold hover:underline">{t('Idara zote', 'All departments')}<ArrowRight className="w-4 h-4" /></Link></section>}
    <div className="resource-card-grid mt-12">{links.map(item => <Link key={item.id} to={item.data.href} className="resource-card-body flex items-center justify-between gap-4 text-primary font-semibold hover:underline">{item.data.title}<ArrowRight className="w-4 h-4 shrink-0" /></Link>)}</div>
  </main><SiteFooter /></div>;
}
