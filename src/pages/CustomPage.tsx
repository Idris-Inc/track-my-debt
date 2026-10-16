import { useParams } from 'react-router-dom';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { useChurchContent, useLang } from '@/data/church-content';

export default function CustomPage() {
  const { slug } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const page = byKind('page').find((item) => item.data.slug === slug)?.data;
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    {page ? <main>
      {page.image && <section className="relative min-h-[320px] flex items-end"><img src={page.image} alt="" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" /><div className="relative max-w-5xl mx-auto w-full px-6 py-12 text-primary-foreground"><p className="text-accent text-xs font-semibold">{page.eyebrow}</p><h1 className="text-4xl md:text-5xl font-semibold mt-2">{page.title}</h1></div></section>}
      <article className="max-w-3xl mx-auto px-6 py-14">{!page.image && <><p className="text-primary text-xs font-semibold">{page.eyebrow}</p><h1 className="text-4xl font-semibold mt-2 mb-8">{page.title}</h1></>}<p className="text-xl font-semibold mb-6">{page.text}</p><div className="story-copy text-lg leading-relaxed whitespace-pre-line">{page.body}</div></article>
    </main> : <main className="max-w-3xl mx-auto px-6 py-20"><h1 className="text-3xl font-semibold">{loading ? t('Inapakia…', 'Loading…') : t('Ukurasa haukupatikana', 'Page not found')}</h1></main>}
    <SiteFooter /></div>;
}
