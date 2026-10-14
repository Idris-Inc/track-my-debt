import { ExternalLink, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { useChurchContent } from '@/data/church-content';

export function embedUrl(link: string) {
  if (!/^https:\/\//.test(link)) return '';
  const yt = link.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1`;
  const channel = link.match(/youtube\.com\/channel\/([\w-]+)/);
  if (channel) return `https://www.youtube.com/embed/live_stream?channel=${channel[1]}`;
  if (/facebook\.com/.test(link)) return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(link)}&show_text=false`;
  return '';
}

export default function LivePage() {
  const live = useChurchContent().byKind('live')[0]?.data ?? {};
  const src = embedUrl(live.streamLink || '');
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-5xl mx-auto px-6 py-12">
      <p className="text-xs font-semibold flex items-center gap-2 text-primary">{live.isLive === 'yes' ? <><span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />LIVE NOW</> : <><Radio className="w-4 h-4" />WORSHIP ONLINE</>}</p>
      <h1 className="text-3xl md:text-4xl font-semibold mt-3">{live.title}</h1>
      <p className="story-copy text-muted-foreground mt-3">{live.text}</p>
      <div className="mt-8 aspect-video bg-ocean rounded-md overflow-hidden grid place-items-center">
        {src ? <iframe src={src} title={live.title} className="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <p className="text-primary-foreground p-6 text-center">The live stream will appear here once the administrator adds the stream link.</p>}
      </div>
      {/^https:\/\//.test(live.streamLink || '') && <Button asChild variant="outline" className="mt-5"><a href={live.streamLink} target="_blank" rel="noopener noreferrer">Open on the streaming site<ExternalLink /></a></Button>}
    </main><SiteFooter /></div>;
}
