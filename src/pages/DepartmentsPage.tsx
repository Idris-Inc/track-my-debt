import SiteFooter from '@/components/church/SiteFooter';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Mail, Phone, User, Users } from 'lucide-react';
import SocialLinks from '@/components/church/SocialLinks';
import { socialLinksFor } from '@/data/flexible-content';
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
      <div className="max-w-6xl mx-auto px-6 py-14 grid lg:grid-cols-[1fr_340px] gap-10 items-start"><article className="story-copy text-lg leading-relaxed whitespace-pre-line min-w-0">{current.data.body || t('Maelezo zaidi kuhusu idara hii yatatolewa hivi karibuni.', 'More about this department will be shared soon.')}</article><DepartmentInfoCard item={current} /></div>
      <OtherDepartments items={items.filter(i => i.id !== current.id && i.published !== false)} hrefFor={(i) => groups.flatMap(g => g.entries).find(e => e.id === i.id)?.href || `/departments/${i.id}`} />
    </main> : <main>
      <section className="max-w-7xl mx-auto px-6 pt-14 pb-8"><p className="text-accent text-xs font-bold uppercase tracking-[0.18em]">{t('Idara za ECF', 'ECF departments')}</p><h1 className="text-4xl md:text-5xl font-semibold mt-3">{t('Idara', 'Departments')}</h1>{id && <p className="mt-4 text-muted-foreground">{t('Idara hiyo haikupatikana.', 'That department could not be found.')}</p>}</section>
      <section className="bg-secondary py-12"><div className="max-w-7xl mx-auto px-6 space-y-10">{groups.map(group => <section key={group.id} aria-label={group.title}><h2 className="text-sm font-semibold text-muted-foreground mb-3">{group.title}</h2><div className="resource-card-grid">{directoryRoots(group.entries).map(item => <article key={item.id} className="resource-card">{item.data.image && <Link to={item.href}><img src={item.data.image} alt="" className="w-full aspect-[10/7] object-contain bg-secondary" /></Link>}<div className="resource-card-body"><Tree nodes={[item]} all={group.entries} />{item.data.text && <p className="story-copy text-sm text-muted-foreground mt-3">{item.data.text}</p>}</div></article>)}</div></section>)}</div></section>
    </main>}<SiteFooter />
  </div>;
}

function DepartmentInfoCard({ item }: { item: ContentItem }) {
  const { t } = useLang();
  const [tab, setTab] = useState<'contact' | 'staff'>('contact');
  const d = item.data;
  const staff = (d.staff || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(r => r[0]);
  const mail = d.email || (/@/.test(d.contact || '') ? d.contact : '');
  return <aside className="lg:sticky lg:top-36 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
    <div className="grid grid-cols-2 p-1.5 gap-1.5 bg-secondary" role="tablist">
      <button role="tab" aria-selected={tab==='contact'} onClick={() => setTab('contact')} className={`rounded-lg py-2.5 text-sm font-semibold ${tab==='contact' ? 'bg-primary text-primary-foreground' : 'hover:bg-background'}`}>{t('Mawasiliano', 'Contacts')}</button>
      <button role="tab" aria-selected={tab==='staff'} onClick={() => setTab('staff')} className={`rounded-lg py-2.5 text-sm font-semibold ${tab==='staff' ? 'bg-primary text-primary-foreground' : 'hover:bg-background'}`}>{t('Watumishi', 'Staff')}</button>
    </div>
    {tab === 'contact' ? <div className="p-5 space-y-3 text-sm">
      {d.leader && <p className="flex items-center gap-2"><User className="w-4 h-4 text-primary" />{d.leader}</p>}
      {d.phone && <a href={`tel:${d.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-primary"><Phone className="w-4 h-4 text-primary" />{d.phone}</a>}
      {mail && <a href={`mailto:${mail}`} className="flex items-center gap-2 hover:text-primary break-all"><Mail className="w-4 h-4 text-primary" />{mail}</a>}
      {d.contact && d.contact !== mail && <p className="whitespace-pre-line">{d.contact}</p>}
      {socialLinksFor(d).length > 0 && <div className="pt-3 border-t border-border"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">{t('Mitandao ya kijamii', 'Social media')}</p><div className="text-primary [&>div]:justify-start"><SocialLinks data={d} /></div></div>}
      {!d.leader && !d.phone && !mail && !d.contact && <p className="text-muted-foreground">{t('Mawasiliano yataongezwa hivi karibuni.', 'Contact details will be added soon.')}</p>}
    </div> : <ul className="p-5 space-y-3 text-sm">
      {staff.length ? staff.map((r, i) => <li key={i} className="flex gap-3"><span className="w-9 h-9 shrink-0 rounded-full bg-secondary grid place-items-center"><Users className="w-4 h-4 text-primary" /></span><span><span className="block font-semibold">{r[0]}</span>{r[1] && <span className="block text-muted-foreground">{r[1]}</span>}{r[2] && <span className="block text-xs break-all">{r[2]}</span>}</span></li>) : <li className="text-muted-foreground">{t('Orodha ya watumishi itaongezwa hivi karibuni.', 'The staff list will be added soon.')}</li>}
    </ul>}
  </aside>;
}

function OtherDepartments({ items, hrefFor }: { items: ContentItem[]; hrefFor: (i: ContentItem) => string }) {
  const { t } = useLang();
  if (!items.length) return null;
  return <section className="bg-secondary py-14"><div className="max-w-7xl mx-auto px-6">
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8"><h2 className="text-2xl md:text-3xl font-semibold">{t('Idara nyingine', 'Other departments')}</h2><Link to="/departments" className="inline-flex items-center gap-2 text-primary font-semibold hover:underline">{t('Tazama idara zote', 'View all departments')}<ArrowRight className="w-4 h-4" /></Link></div>
    <div className="grid md:grid-cols-2 gap-6">{items.slice(0, 6).map(i => <Link key={i.id} to={hrefFor(i)} className="group flex gap-4 rounded-xl bg-primary text-primary-foreground p-2 pr-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-32 sm:w-44 shrink-0 aspect-[4/3] rounded-lg overflow-hidden bg-primary-foreground/10">{i.data.image && <img src={i.data.image} alt="" loading="lazy" className="w-full h-full object-cover" />}</div>
      <div className="py-2 min-w-0"><p className="text-xs font-mono opacity-80">{i.kind === 'ministry' ? t('Huduma', 'Ministry') : t('Idara', 'Department')}</p><h3 className="font-semibold mt-1 group-hover:underline underline-offset-4">{i.data.title}</h3>{i.data.text && <p className="text-sm opacity-90 mt-1 line-clamp-2">{i.data.text}</p>}</div>
    </Link>)}</div>
    <div className="mt-8 text-center"><Link to="/departments" className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-5 py-2.5 font-semibold hover:opacity-90">{t('Idara zote', 'All departments')}<ArrowRight className="w-4 h-4" /></Link></div>
  </div></section>;
}
