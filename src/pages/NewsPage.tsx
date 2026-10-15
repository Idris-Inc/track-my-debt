import SiteFooter from '@/components/church/SiteFooter';
import { ArrowRight, MapPin } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect } from "react";
import ChurchHeader from "@/components/church/ChurchHeader";
import { useChurchContent, useLang, type ContentData } from "@/data/church-content";

export default function NewsPage() {
  const { id } = useParams();
  const { hash, pathname } = useLocation();
  useEffect(() => { const el = document.getElementById(pathname === '/events' ? 'events' : hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100); }, [hash, pathname]);
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const stories = byKind('story').map<ContentData>(item => ({ ...item.data, id: item.id, img: item.data.image, section: item.data.category }));
  const events = byKind('event').map<ContentData>(item => ({ ...item.data, id: item.id }));
  const lead = stories[0];
  if (id) {
    const story = stories.find(item => item.id === id);
    return <div className="ectf min-h-screen bg-background"><ChurchHeader /><main className="max-w-4xl mx-auto px-6 py-14"><Link to="/news" className="text-primary text-sm">← {t("Habari zote", "All news")}</Link>{story ? <article><p className="text-muted-foreground text-sm mt-8">{story.category}{story.date && ` · ${story.date}`}</p><h1 className="text-3xl md:text-5xl font-semibold mt-4 leading-tight">{story.title}</h1><img src={story.image} alt={story.title} className="w-full aspect-[3/2] object-cover mt-8" /><p className="story-copy text-xl mt-8 leading-relaxed">{story.text}</p><div className="story-copy whitespace-pre-line mt-6 leading-loose">{story.body}</div></article> : <p className="py-12">{loading ? t('Inapakia habari…', 'Loading story…') : t('Habari hii haipatikani.', 'This story is not available.')}</p>}</main></div>;
  }
  return (
    <div className="ectf min-h-screen bg-background">
      <ChurchHeader />
      <main>
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-accent font-bold uppercase tracking-[0.18em] text-xs">{t("Habari na Matukio", "News & Events")}</p>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-4">{t("Imani kwa vitendo katika pwani yetu.", "Faith in action across our coast.")}</h1>
            <p className="story-copy mt-6 text-lg text-muted-foreground leading-relaxed">{t("Simulizi za ibada, huduma na ukuaji kutoka makanisa na jamii kote East-Coastal Tanzania Field.", "Stories of worship, service and growth from churches and communities throughout East-Coastal Tanzania Field.")}</p>
          </div>
          {lead && <article className="lg:col-span-7 relative min-h-[430px] overflow-hidden">
            <img src={lead.img} alt={lead.title} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 hero-shade" />
            <div className="absolute inset-x-0 bottom-0 p-7 md:p-10 text-primary-foreground">
              <p className="text-accent text-xs font-bold uppercase">{lead.section} {lead.date}</p>
              <h2 className="text-2xl md:text-4xl font-bold mt-3 max-w-2xl"><Link to={`/news/${lead.id}`}>{lead.title}</Link></h2>
            </div>
          </article>}
        </section>
        <section className="bg-secondary py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <div className="flex items-end justify-between gap-4 mb-9"><h2 className="text-3xl md:text-4xl font-bold">{t("Habari mpya kutoka ECF", "Latest from ECF")}</h2><span className="text-sm text-muted-foreground">{t("Taarifa za Field", "Field updates")}</span></div>
            <div className="grid md:grid-cols-2 gap-px bg-border">
              {stories.slice(1).map((story) => (
                <article key={story.title} className="bg-card group">
                  <img src={story.img} alt={story.title} className="w-full aspect-[16/9] object-cover" />
                  <div className="p-7 md:p-9">
                    <p className="text-accent text-xs font-bold uppercase tracking-[0.14em]">{story.section} · {story.date}</p>
                    <h3 className="text-2xl font-bold mt-3">{story.title}</h3>
                    <p className="story-copy text-muted-foreground mt-3 leading-relaxed">{story.text}</p>
                    <Link to={`/news/${story.id}`} className="inline-flex items-center gap-2 mt-6 font-bold text-primary">{t("Soma habari", "Read story")} <ArrowRight className="w-4 h-4" /></Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="events" className="section-anchor py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-5 md:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-9">{t("Matukio yajayo", "Upcoming events")}</h2>
            {events.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{events.map((event) => <article key={event.id} className="flex gap-5 border border-border rounded-md p-5 bg-card"><div className="w-20 h-24 shrink-0 bg-primary text-primary-foreground rounded-sm flex flex-col items-center justify-center"><span className="text-3xl font-bold">{event.day}</span><span className="text-xs tracking-widest mt-1">{event.month}</span></div><div><h3 className="text-lg font-bold">{event.title}</h3>{event.place && <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5"><MapPin className="w-4 h-4" />{event.place}</p>}</div></article>)}</div> : <p className="text-muted-foreground">{t("Hakuna matukio kwa sasa.", "No upcoming events right now.")}</p>}
          </div>
        </section>
      </main><SiteFooter />
    </div>
  );
}