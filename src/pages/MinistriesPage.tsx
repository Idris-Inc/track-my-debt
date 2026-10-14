import SiteFooter from '@/components/church/SiteFooter';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, User } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { useChurchContent, useLang } from '@/data/church-content';

export default function MinistriesPage() {
  const { id } = useParams();
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const ministries = byKind('ministry');
  const current = id ? ministries.find((item) => item.id === id) : undefined;
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    {current ? <main>
      <section className="relative min-h-[360px] flex items-end"><img src={current.data.image} alt="" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" /><div className="relative max-w-5xl mx-auto w-full px-6 py-12 text-primary-foreground"><Link to="/ministries" className="text-sm flex items-center gap-2 mb-5"><ArrowLeft className="w-4 h-4" />{t('Huduma zote', 'All ministries')}</Link><h1 className="text-4xl md:text-5xl font-semibold">{current.data.title}</h1><p className="story-copy text-lg mt-4 max-w-2xl">{current.data.text}</p></div></section>
      <article className="max-w-3xl mx-auto px-6 py-14"><div className="story-copy text-lg leading-relaxed whitespace-pre-line">{current.data.body || t('Maelezo zaidi kuhusu huduma hii yatatolewa hivi karibuni.', 'More about this ministry will be shared soon.')}</div>{(current.data.leader || current.data.contact) && <div className="mt-10 border-t border-border pt-6 space-y-2 text-sm">{current.data.leader && <p className="flex items-center gap-2"><User className="w-4 h-4 text-primary" />{current.data.leader}</p>}{current.data.contact && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" />{current.data.contact}</p>}</div>}</article>
    </main> : <main className="max-w-7xl mx-auto px-6 py-14"><p className="text-primary text-xs font-semibold mb-3">{t('KUA · UNGANA · HUDUMU', 'GROW · CONNECT · SERVE')}</p><h1 className="text-4xl font-semibold">{t('Huduma zetu', 'Our ministries')}</h1>{id && <p className="mt-4 text-muted-foreground">{t('Huduma hiyo haikupatikana.', 'That ministry could not be found.')}</p>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">{ministries.map((item) => <Link key={item.id} to={`/ministries/${item.id}`} className="group border border-border rounded-md overflow-hidden hover:shadow-lg transition-shadow"><img src={item.data.image} alt="" loading="lazy" className="w-full aspect-[4/3] object-cover" /><div className="p-5"><h2 className="font-semibold group-hover:underline">{item.data.title}</h2><p className="text-sm text-muted-foreground mt-2 line-clamp-2">{item.data.text}</p><span className="text-sm text-primary mt-3 flex items-center gap-1">{t('Jifunze zaidi', 'Learn more')}<ArrowRight className="w-4 h-4" /></span></div></Link>)}</div>
    </main>}<SiteFooter />
  </div>;
}
