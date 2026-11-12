import SiteFooter from '@/components/church/SiteFooter';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, User } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { ContentItem, useChurchContent, useLang } from '@/data/church-content';
import { departmentDirectory, directoryRoots } from '@/data/department-directory';

type Node = ContentItem & { href: string };
function Tree({ nodes, all, depth = 0 }: { nodes: Node[]; all: Node[]; depth?: number }) {
  return <ul className={depth ? 'ml-2 pl-4 border-l border-border' : ''}>{nodes.map((item) => { const kids = depth < 4 ? all.filter((c) => c.data.parent === item.id) : []; return <li key={item.id} className="relative">{depth > 0 && <span aria-hidden className="absolute -left-4 top-[0.9rem] w-3 border-t border-border" />}<Link to={item.href} className="group flex items-start gap-2 py-1.5 text-[15px] hover:text-primary"><ArrowRight className="w-4 h-4 mt-1 shrink-0 text-accent transition-transform group-hover:translate-x-1" /><span className={`group-hover:underline underline-offset-4 ${kids.length ? 'font-semibold' : ''}`}>{item.data.title}</span></Link>{kids.length > 0 && <Tree nodes={kids} all={all} depth={depth + 1} />}</li>; })}</ul>;
}

export default function DepartmentsPage() {
  const { id } = useParams();
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const items = [...byKind('department'), ...byKind('ministry')];
  const current = id ? items.find((item) => item.id === id) : undefined;
  const groups = departmentDirectory(byKind('departmentcategory'), items.filter(i => i.kind === 'department'), items.filter(i => i.kind === 'ministry'), t('Nyingine', 'Other'));
  const categoryTitle = groups.find(group => group.entries.some(item => item.id === current?.id))?.title;
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    {current ? <main>
      <section className="max-w-6xl mx-auto px-6 pt-12"><Link to="/departments" className="text-primary text-sm flex items-center gap-2 mb-5"><ArrowLeft className="w-4 h-4" />{t('Idara zote', 'All departments')}</Link><h1 className="text-4xl font-semibold">{current.data.title}</h1><p className="story-copy text-lg text-muted-foreground mt-5">{current.data.text}</p>{current.data.image && <img src={current.data.image} alt={current.data.title} className="w-full aspect-[16/9] max-h-[480px] object-contain bg-secondary mt-8" />}</section>
      <article className="max-w-3xl mx-auto px-6 py-14"><div className="story-copy text-lg leading-relaxed whitespace-pre-line">{current.data.body || t('Maelezo zaidi kuhusu idara hii yatatolewa hivi karibuni.', 'More about this department will be shared soon.')}</div>{(current.data.leader || current.data.contact) && <div className="mt-10 border-t border-border pt-6 space-y-2 text-sm">{current.data.leader && <p className="flex items-center gap-2"><User className="w-4 h-4 text-primary" />{current.data.leader}</p>}{current.data.contact && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" />{current.data.contact}</p>}</div>}</article>
    </main> : <main>
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-8"><p className="text-accent text-xs font-bold uppercase tracking-[0.18em]">{t('Idara za ECF', 'ECF departments')}</p><h1 className="text-4xl md:text-5xl font-semibold mt-3">{t('Idara', 'Departments')}</h1>{id && <p className="mt-4 text-muted-foreground">{t('Idara hiyo haikupatikana.', 'That department could not be found.')}</p>}</section>
      <section className="bg-secondary py-12"><div className="max-w-7xl mx-auto px-6 space-y-10">{groups.map(group => <section key={group.id} aria-label={group.title}><h2 className="text-sm font-semibold text-muted-foreground mb-3">{group.title}</h2><div className="resource-card-grid">{directoryRoots(group.entries).map(item => <article key={item.id} className="resource-card">{item.data.image && <Link to={item.href}><img src={item.data.image} alt="" className="w-full aspect-[10/7] object-contain bg-secondary" /></Link>}<div className="resource-card-body"><Tree nodes={[item]} all={group.entries} />{item.data.text && <p className="story-copy text-sm text-muted-foreground mt-3">{item.data.text}</p>}</div></article>)}</div></section>)}</div></section>
    </main>}<SiteFooter />
  </div>;
}
