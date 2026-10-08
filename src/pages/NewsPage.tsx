import { ArrowRight } from "lucide-react";
import ChurchHeader from "@/components/church/ChurchHeader";
import youth from "@/assets/ectf-youth.jpg";
import church from "@/assets/ectf-church.jpg";
import health from "@/assets/ectf-health.jpg";

const stories = [
  { img: youth, section: "Youth", date: "Oct 2, 2026", title: "Pathfinders clean 12 km of Bagamoyo coastline", text: "More than 400 young people joined a community service day across five districts." },
  { img: health, section: "Health", date: "Sep 24, 2026", title: "Free health expo serves 2,300 people in Kilwa", text: "Volunteer doctors and nurses offered screenings, counselling and healthy-living classes." },
  { img: church, section: "Church Growth", date: "Sep 12, 2026", title: "New sanctuary dedicated in Mkuranga", text: "Members celebrated the opening of a 600-seat church built over three years of giving." },
];

export default function NewsPage() {
  return (
    <div className="ectf min-h-screen bg-background">
      <ChurchHeader />
      <main>
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-accent font-bold uppercase tracking-[0.18em] text-xs">News & stories</p>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-4">Faith in action across our coast.</h1>
            <p className="story-copy mt-6 text-lg text-muted-foreground leading-relaxed">Stories of worship, service and growth from churches and communities throughout East-Coastal Tanzania Field.</p>
          </div>
          <article className="lg:col-span-7 relative min-h-[430px] overflow-hidden">
            <img src={stories[0].img} alt={stories[0].title} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 hero-shade" />
            <div className="absolute inset-x-0 bottom-0 p-7 md:p-10 text-primary-foreground">
              <p className="text-accent text-xs font-bold uppercase tracking-[0.16em]">{stories[0].section} · {stories[0].date}</p>
              <h2 className="text-2xl md:text-4xl font-bold mt-3 max-w-2xl">{stories[0].title}</h2>
            </div>
          </article>
        </section>
        <section className="bg-secondary py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="flex items-end justify-between gap-4 mb-9"><h2 className="text-3xl md:text-4xl font-bold">Latest from ECF</h2><span className="text-sm text-muted-foreground">Field updates</span></div>
            <div className="grid md:grid-cols-2 gap-px bg-border">
              {stories.slice(1).map((story) => (
                <article key={story.title} className="bg-card group">
                  <img src={story.img} alt={story.title} className="w-full aspect-[16/9] object-cover" />
                  <div className="p-7 md:p-9">
                    <p className="text-accent text-xs font-bold uppercase tracking-[0.14em]">{story.section} · {story.date}</p>
                    <h3 className="text-2xl font-bold mt-3">{story.title}</h3>
                    <p className="story-copy text-muted-foreground mt-3 leading-relaxed">{story.text}</p>
                    <a href="#" className="inline-flex items-center gap-2 mt-6 font-bold text-primary">Read story <ArrowRight className="w-4 h-4" /></a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}