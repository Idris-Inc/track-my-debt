import SiteFooter from '@/components/church/SiteFooter';
import { BookOpen, Globe2, HeartHandshake, Users } from "lucide-react";
import ChurchHeader from "@/components/church/ChurchHeader";
import { useChurchContent, photos } from "@/data/church-content";

const values = [
  { icon: BookOpen, title: "Biblical truth", text: "Growing as disciples through Scripture, prayer and Sabbath worship." },
  { icon: HeartHandshake, title: "Compassionate service", text: "Meeting practical needs with the love and care of Jesus." },
  { icon: Users, title: "Connected community", text: "Building welcoming congregations for every generation." },
  { icon: Globe2, title: "Gospel mission", text: "Sharing eternal hope throughout Tanzania’s eastern coast." },
];

export default function AboutPage() {
  const { byKind } = useChurchContent();
  const about = byKind("about")[0]?.data;
  return (
    <div className="ectf min-h-screen bg-background">
      <ChurchHeader />
      <main>
        <section className="grid lg:grid-cols-12 min-h-[620px]">
          <div className="lg:col-span-8 relative min-h-[480px] flex items-end p-6 md:p-14">
            <img src={about?.image || photos.group} alt="ECF members worshipping together" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 hero-shade" />
            <div className="relative text-primary-foreground max-w-3xl">
              <p className="text-accent font-bold uppercase tracking-[0.18em] text-xs">About ECF</p>
              <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-4">{about?.title}</h1>
              <p className="story-copy mt-5 text-lg opacity-90 max-w-2xl">{about?.text}</p>
            </div>
          </div>
          <aside className="lg:col-span-4 bg-primary text-primary-foreground p-8 md:p-12 flex flex-col justify-between">
            <div>
              <p className="text-accent font-bold uppercase tracking-[0.18em] text-xs">Our mission</p>
              <h2 className="text-3xl font-bold mt-4 leading-tight">{about?.mission}</h2>
              <p className="story-copy mt-6 opacity-80 leading-relaxed">Together we worship on the Sabbath, care for our communities and prepare for the soon return of Jesus.</p>
            </div>
            <dl className="grid grid-cols-3 gap-4 pt-10 border-t border-primary-foreground/20 mt-10">
              {[['150+', 'Churches'], ['48k', 'Members'], ['5', 'Regions']].map(([number, label]) => <div key={label}><dt className="text-3xl font-bold text-accent">{number}</dt><dd className="text-xs opacity-70 mt-1">{label}</dd></div>)}
            </dl>
          </aside>
        </section>
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5"><img src={about?.secondaryImage || photos.discussion} alt="Church members in conversation" className="w-full aspect-[4/5] object-cover" /></div>
          <div className="lg:col-span-7">
            <p className="text-accent font-bold uppercase tracking-[0.18em] text-xs">What guides us</p>
            <h2 className="text-3xl md:text-5xl font-bold mt-4">Christ-centred. Community-minded. Hope-filled.</h2>
            <div className="grid sm:grid-cols-2 gap-px bg-border mt-10">
              {values.map(({ icon: Icon, title, text }) => <div key={title} className="bg-background p-6"><Icon className="w-7 h-7 text-accent" /><h3 className="font-bold text-lg mt-5">{title}</h3><p className="story-copy text-sm text-muted-foreground mt-2 leading-relaxed">{text}</p></div>)}
            </div>
          </div>
        </section>
      </main><SiteFooter />
    </div>
  );
}