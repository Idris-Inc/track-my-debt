import { Mail, MapPin, Phone } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { useChurchContent } from '@/data/church-content';

export default function InformationPage({ kind }: { kind: string }) {
  const { byKind } = useChurchContent();
  const page = byKind(kind)[0]?.data ?? {};
  const footer = byKind('footer')[0]?.data ?? {};
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-6xl mx-auto px-6 md:px-8 py-12">
      <p className="text-accent text-sm font-semibold">{page.eyebrow}</p>
      <h1 className="text-4xl font-semibold mt-3">{page.title}</h1>
      {page.text && <p className="story-copy text-lg text-muted-foreground mt-5 max-w-3xl">{page.text}</p>}
      {page.image && <img src={page.image} alt={page.title} className="w-full max-h-[480px] aspect-[16/9] object-contain bg-secondary mt-8" />}
      {page.body && <div className="story-copy whitespace-pre-line text-lg mt-8 max-w-3xl">{page.body}</div>}
      {kind === 'contacts' && <div className="resource-card-grid mt-10">
        {footer.address && <section className="resource-card-body"><MapPin className="text-primary mb-3" /><p>{footer.address}</p></section>}
        {footer.phone && <a href={`tel:${footer.phone}`} className="resource-card-body hover:text-primary"><Phone className="mb-3" />{footer.phone}</a>}
        {footer.email && <a href={`mailto:${footer.email}`} className="resource-card-body break-all hover:text-primary"><Mail className="mb-3" />{footer.email}</a>}
      </div>}
    </main><SiteFooter /></div>;
}
