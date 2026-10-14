import SiteFooter from '@/components/church/SiteFooter';
import { useState } from 'react';
import { Facebook, Instagram, Mail, Phone, Twitter, Youtube, RotateCcw } from 'lucide-react';
import ChurchHeader from '@/components/church/ChurchHeader';
import { useChurchContent, type ContentData } from '@/data/church-content';

function Socials({ data }: { data: ContentData }) {
  const list = [
    { key: 'facebook', icon: Facebook, label: 'Facebook' }, { key: 'instagram', icon: Instagram, label: 'Instagram' },
    { key: 'x', icon: Twitter, label: 'X' }, { key: 'youtube', icon: Youtube, label: 'YouTube' },
  ].filter((item) => /^https:\/\//.test(data[item.key] || ''));
  return <div className="flex gap-2">{list.map(({ key, icon: Icon, label }) => <a key={key} href={data[key]} target="_blank" rel="noopener noreferrer" aria-label={`${data.title} on ${label}`} onClick={(e) => e.stopPropagation()} className="w-9 h-9 grid place-items-center rounded-full border border-current/30 hover:bg-accent hover:text-accent-foreground"><Icon className="w-4 h-4" /></a>)}</div>;
}

function LeaderCard({ data }: { data: ContentData }) {
  const [flipped, setFlipped] = useState(false);
  return <div className="flip-card h-[460px]">
    <button type="button" aria-pressed={flipped} aria-label={`${flipped ? 'Hide' : 'Show'} details for ${data.title}`} onClick={() => setFlipped((v) => !v)} className={`flip-inner w-full h-full text-left ${flipped ? 'is-flipped' : ''}`}>
      <div className="flip-face rounded-md overflow-hidden border border-border bg-card">
        <img src={data.image} alt={data.title} loading="lazy" className="w-full h-[340px] object-cover object-top" />
        <div className="p-5"><h2 className="text-lg font-semibold">{data.title}</h2><p className="text-sm text-primary mt-1">{data.position}</p><p className="text-xs text-muted-foreground mt-3">Tap photo for full profile</p></div>
      </div>
      <div className="flip-face flip-back rounded-md bg-ocean text-primary-foreground p-6 flex flex-col">
        <p className="text-accent text-xs font-semibold">{data.position}</p>
        <h2 className="text-xl font-semibold mt-2">{data.title}</h2>
        <p className="story-copy text-sm leading-relaxed mt-4 flex-1 overflow-y-auto whitespace-pre-line opacity-90">{data.bio || 'Profile details coming soon.'}</p>
        <div className="space-y-2 text-sm mt-4">{data.email && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent" />{data.email}</p>}{data.phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent" />{data.phone}</p>}</div>
        <div className="flex items-center justify-between mt-5"><Socials data={data} /><RotateCcw className="w-4 h-4 opacity-70" /></div>
      </div>
    </button>
  </div>;
}

export default function TeamPage() {
  const leaders = useChurchContent().byKind('leader');
  return <div className="ectf min-h-screen bg-background"><ChurchHeader />
    <main className="max-w-7xl mx-auto px-6 py-14"><p className="text-primary text-xs font-semibold mb-3">SERVANT LEADERSHIP</p><h1 className="text-4xl font-semibold">Our ECF leaders</h1><p className="story-copy text-muted-foreground mt-4 max-w-2xl">Meet the team serving the churches of East-Coastal Tanzania Field. Select a photo to read more.</p>
      {leaders.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">{leaders.map((item) => <LeaderCard key={item.id} data={item.data} />)}</div> : <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">Leader profiles will appear here once added by the website administrator.</p>}
    </main><SiteFooter />
  </div>;
}
