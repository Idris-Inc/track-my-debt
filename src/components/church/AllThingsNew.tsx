import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang, safeLink } from '@/data/church-content';

export default function AllThingsNew() {
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const content = byKind('newsection')[0]?.data;
  const stories = byKind('story');
  const [flipped, setFlipped] = useState(false);
  if (!content) return null;
  return <section id="all-things-new" className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8"><h2 className="text-3xl md:text-4xl font-semibold">{content.title}</h2><Button variant="outline" onClick={() => setFlipped(v => !v)} aria-expanded={flipped}><RotateCcw className="w-4 h-4" />{flipped ? t('Rudi', 'Back') : content.label}</Button></div>
    <div className="flip-card"><div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
      <div className="flip-face grid md:grid-cols-2" aria-hidden={flipped}><img src={content.image} alt={content.title} className="block w-full aspect-[10/7] self-start object-cover object-center bg-secondary" /><div className="bg-ocean text-primary-foreground p-8 md:p-12 flex flex-col justify-center"><p className="text-accent text-sm font-semibold">{content.eyebrow}</p><h3 className="text-2xl md:text-3xl font-semibold mt-4">{content.heading}</h3><p className="story-copy mt-5 leading-relaxed">{content.text}</p><Button asChild variant="link" className="self-start text-primary-foreground px-0 mt-5"><a href={safeLink(content.href)}>{content.button}<ArrowRight /></a></Button></div></div>
      <div className="flip-face flip-back grid md:grid-cols-2 border border-border" aria-hidden={!flipped}><div className="bg-secondary p-8 md:p-12 flex flex-col justify-center"><h3 className="text-2xl font-semibold">{content.heading}</h3><p className="story-copy mt-5 whitespace-pre-line leading-relaxed">{content.body || content.text}</p></div><div tabIndex={flipped ? 0 : -1} role="region" aria-label={content.feedTitle} className="h-80 md:h-[440px] overflow-y-auto overscroll-contain p-6 md:p-8"><h3 className="text-xl font-semibold mb-6">{content.feedTitle}</h3>{stories.map(story => <Link key={story.id} to={`/news/${story.id}`} className="grid grid-cols-[96px_1fr] gap-4 py-5 border-t border-border hover:text-primary"><img src={story.data.image} alt="" className="w-24 h-24 object-cover" /><div><p className="text-xs text-muted-foreground mb-2">{story.data.category}</p><h4 className="font-semibold">{story.data.title}</h4><p className="text-sm text-muted-foreground mt-2">{story.data.text}</p></div></Link>)}</div></div>
    </div></div>
  </section>;
}