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
      <article className="max-w-6xl mx-auto px-6 py-12"><p className="text-accent text-sm font-semibold">{page.eyebrow}</p><h1 className="text-4xl font-semibold mt-3">{page.title}</h1><p className="story-copy text-lg text-muted-foreground mt-5">{page.text}</p>{page.image && <img src={page.image} alt={page.title} className="w-full aspect-[16/9] max-h-[480px] object-contain bg-secondary mt-8" />}<div className="story-copy text-lg whitespace-pre-line mt-8 max-w-3xl">{page.body}</div></article>
    </main> : <main className="max-w-3xl mx-auto px-6 py-20"><h1 className="text-3xl font-semibold">{loading ? t('Inapakia…', 'Loading…') : t('Ukurasa haukupatikana', 'Page not found')}</h1></main>}
    <SiteFooter /></div>;
}
