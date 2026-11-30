import { BriefcaseBusiness, CalendarClock, MapPin } from 'lucide-react';
import { useState } from 'react';
import JobApplicationForm from '@/components/church/JobApplicationForm';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang } from '@/data/church-content';

const safeApply = (href = '') => /^(https:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : '';

export default function CareersPage() {
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const page = byKind('careers')[0]?.data ?? {};
  const jobs = byKind('job');
  const open = page.careersOpen !== 'no';
  const [applying, setApplying] = useState<string | null>(null);
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-6xl mx-auto px-6 md:px-8 py-12">
      <p className="text-accent text-sm font-semibold">{page.eyebrow}</p>
      <h1 className="text-4xl font-semibold mt-3">{page.title}</h1>
      {!open ? <p className="story-copy text-lg text-muted-foreground mt-6">{page.closedText}</p> : <>
        {page.text && <p className="story-copy text-lg text-muted-foreground mt-5 max-w-3xl">{page.text}</p>}
        {page.image && <img src={page.image} alt={page.title} className="w-full max-h-[420px] aspect-[16/9] object-contain bg-secondary mt-8" />}
        {page.body && <div className="story-copy whitespace-pre-line text-lg mt-8 max-w-3xl">{page.body}</div>}
        <h2 className="text-2xl font-semibold mt-12 mb-5">{t('Nafasi zilizo wazi', 'Open positions')}</h2>
        {!loading && !jobs.length ? <p className="text-muted-foreground">{page.emptyText}</p> :
          <div className="grid md:grid-cols-2 gap-5">{jobs.map(({ id, data: job }) => { const apply = safeApply(job.applyLink); return <article key={id} className="border border-border rounded-md p-6 flex flex-col">
            {job.department && <p className="text-xs font-semibold uppercase tracking-widest text-accent">{job.department}</p>}
            <h3 className="text-xl font-semibold mt-2 break-words">{job.title}</h3>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              {job.location && <li className="flex gap-2"><MapPin className="w-4 h-4 mt-0.5 shrink-0" />{job.location}</li>}
              {job.type && <li className="flex gap-2"><BriefcaseBusiness className="w-4 h-4 mt-0.5 shrink-0" />{job.type}</li>}
              {job.deadline && <li className="flex gap-2"><CalendarClock className="w-4 h-4 mt-0.5 shrink-0" />{t('Mwisho wa kuomba', 'Apply by')}: {job.deadline}</li>}
            </ul>
            {job.text && <p className="mt-4">{job.text}</p>}
            {job.body && <div className="story-copy whitespace-pre-line text-muted-foreground mt-3">{job.body}</div>}
            <div className="mt-6 flex flex-wrap gap-3"><Button variant="outline" onClick={() => setApplying(applying === id ? null : id)}>{job.applyLabel || t('Omba sasa', 'Apply now')}</Button>{apply && <Button asChild variant="link"><a href={apply} target="_blank" rel="noreferrer">{t('Kiungo kingine cha maombi', 'Alternative application link')}</a></Button>}</div>
            {applying === id && <JobApplicationForm jobId={id} onClose={() => setApplying(null)} />}
          </article>; })}</div>}
      </>}
    </main><SiteFooter /></div>;
}
