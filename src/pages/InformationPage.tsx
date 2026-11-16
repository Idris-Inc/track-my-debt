import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import SocialLinks from '@/components/church/SocialLinks';
import { Button } from '@/components/ui/button';
import { socialLinksFor } from '@/data/flexible-content';
import { useChurchContent, useLang } from '@/data/church-content';

export default function InformationPage({ kind }: { kind: string }) {
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const page = byKind(kind)[0]?.data ?? {};
  const footer = byKind('footer')[0]?.data ?? {};
  if (kind === 'contacts') return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main>
      <section className="bg-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-6 md:px-8 pt-12 pb-14 md:pt-16 md:pb-20">
          <p className="text-primary text-sm font-semibold flex items-center gap-3"><span className="h-0.5 w-8 bg-accent" aria-hidden="true" />{page.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-semibold mt-5 leading-tight break-words">{page.title}</h1>
          {page.text && <p className="story-copy text-lg leading-relaxed text-muted-foreground mt-6 max-w-2xl">{page.text}</p>}
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16 grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-start">
        <div className="min-w-0">
          {page.image && <img src={page.image} alt={page.title} loading="lazy" className="w-full h-auto rounded-md" />}
          {footer.address && <div className="flex items-start gap-4 mt-7 border-l-4 border-accent pl-5 py-1"><MapPin className="w-5 h-5 shrink-0 mt-1 text-primary" /><div className="min-w-0"><h2 className="font-semibold">{t('Anwani', 'Address')}</h2><p className="mt-2 text-muted-foreground whitespace-pre-line leading-relaxed break-words">{footer.address}</p></div></div>}
        </div>
        <div className="min-w-0">
          <div className="border-t border-border">
            {footer.phone && <div className="py-6 border-b border-border flex gap-4 items-start"><Phone className="w-5 h-5 shrink-0 mt-1 text-primary" /><div className="flex-1 min-w-0"><h2 className="text-xs font-semibold text-muted-foreground">{t('Simu', 'Phone')}</h2><Button asChild variant="link" className="mt-2 p-0 h-auto w-full justify-between whitespace-normal text-left text-lg"><a href={`tel:${footer.phone}`}><span className="break-all">{footer.phone}</span><ArrowRight className="shrink-0" /></a></Button></div></div>}
            {footer.email && <div className="py-6 border-b border-border flex gap-4 items-start"><Mail className="w-5 h-5 shrink-0 mt-1 text-primary" /><div className="flex-1 min-w-0"><h2 className="text-xs font-semibold text-muted-foreground">{t('Barua pepe', 'Email')}</h2><Button asChild variant="link" className="mt-2 p-0 h-auto w-full justify-between whitespace-normal text-left text-lg"><a href={`mailto:${footer.email}`}><span className="break-all">{footer.email}</span><ArrowRight className="shrink-0" /></a></Button></div></div>}
          </div>
          {page.body && <div className="story-copy whitespace-pre-line text-muted-foreground leading-relaxed mt-7 break-words">{page.body}</div>}
          {socialLinksFor(footer).length > 0 && <div className="mt-8 pt-6 border-t border-border"><h2 className="font-semibold mb-4">{t('Mitandao ya kijamii', 'Social media')}</h2><div className="flex justify-start text-primary"><SocialLinks data={footer} /></div></div>}
        </div>
      </section>
    </main><SiteFooter /></div>;
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-6xl mx-auto px-6 md:px-8 py-12">
      <p className="text-accent text-sm font-semibold">{page.eyebrow}</p>
      <h1 className="text-4xl font-semibold mt-3">{page.title}</h1>
      {page.text && <p className="story-copy text-lg text-muted-foreground mt-5 max-w-3xl">{page.text}</p>}
      {page.image && <img src={page.image} alt={page.title} className="w-full max-h-[480px] aspect-[16/9] object-contain bg-secondary mt-8" />}
      {page.body && <div className="story-copy whitespace-pre-line text-lg mt-8 max-w-3xl">{page.body}</div>}
    </main><SiteFooter /></div>;
}
