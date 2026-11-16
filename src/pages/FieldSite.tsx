import { givingAccounts } from '@/data/flexible-content';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Globe, GraduationCap, HeartHandshake, MapPin, Music, PlayCircle, Search, Stethoscope, Users, Baby, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import AllThingsNew from '@/components/church/AllThingsNew';
import ScrollRow from '@/components/church/ScrollRow';
import PrayerSection from '@/components/church/PrayerSection';
import { useChurchContent, useLang, photos, safeLink, type ContentData } from '@/data/church-content';
const hero = photos.group;
const church = photos.preacher;
const ministries = [
  { icon: Users, name: 'Youth & Pathfinders' }, { icon: Baby, name: 'Children' },
  { icon: HeartHandshake, name: 'Women' }, { icon: Stethoscope, name: 'Health' },
  { icon: GraduationCap, name: 'Education' }, { icon: BookOpen, name: 'Sabbath School' },
  { icon: Music, name: 'Music' }, { icon: MapPin, name: 'Evangelism' },
];
const shortcuts = [
  { icon: MapPin, label: 'Find a church', href: '/churches' },
  { icon: PlayCircle, label: 'Sabbath worship', href: '#watch' },
  { icon: CalendarDays, label: 'Upcoming events', href: '#events' },
  { icon: HeartHandshake, label: 'Tithes & offerings', href: '#give' },
];
const faithLinks = [
  { label: 'Find answers', href: 'https://www.adventist.org/jesus/' },
  { label: 'Understand the Bible', href: 'https://www.adventist.org/bible/' },
  { label: 'What do Adventists believe?', href: 'https://www.adventist.org/beliefs/' },
  { label: 'Ask for prayer', href: '#prayer' },
];

export default function FieldSite() {
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const slides = byKind('slide').map(item => item.data);
  const stories = byKind('story').map<ContentData>(item => ({ ...item.data, id: item.id }));
  const events = byKind('event').map<ContentData>(item => ({ ...item.data, id: item.id }));
  const home = byKind('home')[0]?.data;
  const live = byKind('live')[0]?.data;
  const ministryItems = [...byKind('department'), ...byKind('ministry')];
  const prayer = byKind('prayer')[0]?.data;
  const iconMap: Record<string, typeof MapPin> = { map: MapPin, play: PlayCircle, calendar: CalendarDays, heart: HeartHandshake, book: BookOpen, users: Users, music: Music, globe: Globe };
  const shortcutItems = byKind('shortcut').map((item) => ({ icon: iconMap[item.data.icon] || ArrowRight, label: item.data.title, href: safeLink(item.data.href || '/'), image: item.data.image }));
  const faithItems = byKind('faithlink').map((item) => ({ label: item.data.title, href: safeLink(item.data.href || '/') }));
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (paused || hovered || focused || reduced || slides.length < 2) return;
    const timer = window.setInterval(() => { if (!document.hidden) setActive(value => (value + 1) % slides.length); }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reduced, slides.length]);
  const [query, setQuery] = useState('');
  const slide = slides[active % slides.length];
  if (!slide) return <div className="ectf min-h-screen bg-background"><ChurchHeader /><main className="max-w-7xl mx-auto px-6 py-20"><h1 className="text-4xl font-semibold">East-Coastal Tanzania Field (ECF)</h1><Link to="/news" className="inline-block mt-6 text-primary">{t('Habari kutoka Field', 'News from the Field')}</Link></main></div>;
  const searchItems = byKind('searchlink').map((item) => ({ name: item.data.title, href: safeLink(item.data.href || '/'), terms: item.data.terms || '' }));
  const results = searchItems.filter((item) => `${item.name} ${item.terms}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="ectf min-h-screen bg-background">
      <div className="relative">
        <ChurchHeader floating />
        <section className="home-hero relative flex items-center overflow-hidden" aria-label={t('Karibu ECF', 'Welcome to ECF')} aria-roledescription="carousel" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
          <img key={slide.image} src={slide.image} alt={slide.alt} width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 home-hero-shade" />
          <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-24 text-primary-foreground">
            <p className="text-xs md:text-sm font-semibold mb-5">{slide.eyebrow}</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.12] max-w-3xl">{slide.title}</h1>
            <p className="story-copy text-lg md:text-xl leading-relaxed max-w-xl mt-6">{slide.text}</p>
            <Button asChild size="lg" className="mt-8 rounded-sm bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to={safeLink(slide.href)}>{slide.label}<ArrowRight /></Link>
            </Button>
          </div>
          <div className="absolute bottom-6 inset-x-6 md:inset-x-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 sm:gap-3 text-primary-foreground" aria-label={t('Slaidi kuu', 'Featured slides')}>
              <span className="text-xs tabular-nums whitespace-nowrap shrink-0 mr-2">{String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
              {slides.map((item, index) => <Button key={item.title} variant="ghost" size="icon" className="h-9 w-9 hover:bg-primary-foreground/10" aria-label={`Show slide ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)}><span className={`block h-1 w-6 ${active === index ? 'bg-accent' : 'bg-primary-foreground/40'}`} /></Button>)}
              <Button variant="ghost" size="icon" title={t('Slaidi iliyopita', 'Previous slide')} aria-label={t('Slaidi iliyopita', 'Previous slide')} className="hover:bg-primary-foreground/10" onClick={() => setActive((active + slides.length - 1) % slides.length)}><ArrowLeft /></Button>
              <Button variant="ghost" size="icon" title={t('Slaidi inayofuata', 'Next slide')} aria-label={t('Slaidi inayofuata', 'Next slide')} className="hover:bg-primary-foreground/10" onClick={() => setActive((active + 1) % slides.length)}><ArrowRight /></Button>
              <Button variant="ghost" size="icon" aria-label={paused ? t('Endesha slaidi', 'Play slideshow') : t('Simamisha slaidi', 'Pause slideshow')} title={paused ? t('Endesha slaidi', 'Play slideshow') : t('Simamisha slaidi', 'Pause slideshow')} className="hover:bg-primary-foreground/10" onClick={() => setPaused(value => !value)}>{paused ? <Play /> : <Pause />}</Button>
            </div>
            <div className="hidden sm:flex items-center gap-4 bg-card text-card-foreground p-3 rounded-md max-w-md">
              <img src={slide.image} alt="" className="h-12 w-16 object-cover rounded-sm" />
              <div><p className="text-sm font-semibold">{slide.caption}</p><p className="text-xs text-muted-foreground mt-1">{slide.detail}</p></div>
            </div>
          </div>
        </section>
      </div>
      <main>
        <section className="bg-secondary border-b border-border" aria-label={t('Viungo vya haraka', 'Quick links')}>
          <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 px-5 md:px-8">
            {shortcutItems.map(({ icon: Icon, label, href, image }) => <Button key={label} asChild variant="ghost" className="h-auto min-h-24 justify-start whitespace-normal rounded-none border-b lg:border-b-0 border-border py-5 px-3 md:px-6 text-primary hover:bg-background"><a href={href} {...(/^https:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}><>{image ? <img src={image} alt="" className="h-12 w-16 object-contain" /> : <Icon className="text-primary" />}</><span className="flex-1 text-left font-semibold">{label}</span><ArrowRight className="opacity-50" /></a></Button>)}
          </div>
        </section>
        <section className="px-6 py-14 md:py-16 max-w-3xl mx-auto text-center" aria-label={t('Tafuta ECF', 'Search ECF')}>
          <h2 className="text-2xl md:text-3xl font-semibold">{home?.searchTitle}</h2>
          <div className="relative mt-6"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><input type="search" aria-label={t('Tafuta kurasa na rasilimali za ECF', 'Search ECF pages and resources')} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={home?.searchPlaceholder} className="w-full h-14 rounded-sm border border-border bg-background pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" /></div>
          {query.trim() ? <div className="mt-3 border border-border text-left" aria-live="polite">{results.length ? results.map((item) => <Button key={item.name} asChild variant="ghost" className="w-full justify-between rounded-none">{/^https:/.test(item.href) ? <a href={item.href}>{item.name}<ArrowRight /></a> : <Link to={item.href}>{item.name}<ArrowRight /></Link>}</Button>) : <p className="p-4 text-sm text-muted-foreground">{t('Hakuna kilichopatikana.', 'No matches found.')}</p>}</div> : <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-4">{searchItems.slice(0, 3).map((item) => <Link key={item.name} to={item.href} className="text-xs text-muted-foreground underline underline-offset-4 hover:text-primary">{item.name}</Link>)}</div>}
        </section>
        <section id="news" className="section-anchor bg-ocean text-primary-foreground py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-9"><div><p className="text-accent text-xs font-semibold mb-3">{home?.spotlightEyebrow}</p><h2 className="text-3xl md:text-4xl font-semibold">{home?.spotlightTitle}</h2></div><Button asChild variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10"><Link to="/news">{t('Habari zote', 'All news')}<ArrowRight /></Link></Button></div>
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-start">
              {stories[0] && <article className="group min-w-0"><Link to={`/news/${stories[0].id}`}><img src={stories[0].image} alt={stories[0].title} loading="lazy" className="w-full aspect-[16/9] object-contain bg-primary-foreground/10 rounded-sm" /><p className="text-xs text-accent mt-6 flex items-center gap-2"><BookOpen className="w-4 h-4" />{stories[0].category}{stories[0].date && ` · ${stories[0].date}`}</p><h3 className="text-2xl md:text-3xl font-semibold mt-4 leading-snug group-hover:underline">{stories[0].title}</h3><p className="story-copy mt-4 opacity-80 leading-relaxed">{stories[0].text}</p></Link></article>}
              <aside aria-label="Latest news and events" className="min-w-0"><h3 className="text-sm font-semibold pb-5 border-b border-primary-foreground/25">{t('HABARI MPYA NA MATUKIO', 'LATEST NEWS & EVENTS')}</h3><ScrollRow autoScroll label={t('Habari mpya na matukio', 'Latest news and events')}><div className="contents">{stories.slice(1).map(story => <article key={story.id} className="shrink-0 w-[82%] sm:w-80 lg:w-96 snap-start"><Link to={`/news/${story.id}`} className="group block"><img src={story.image} alt="" loading="lazy" className="aspect-[8/5] w-full object-cover rounded-sm" /><h4 className="text-base font-medium leading-snug mt-4 group-hover:underline">{story.title}</h4><p className="text-xs opacity-70 mt-2">{story.category}</p></Link></article>)}{events.map((event) => <article key={event.id} className="shrink-0 w-[82%] sm:w-80 lg:w-96 snap-start"><Link to={`/events/${event.id}`} className="group block">{event.image ? <img src={event.image} alt="" loading="lazy" className="aspect-[8/5] w-full object-cover rounded-sm" /> : <div className="aspect-[8/5] w-full rounded-sm bg-primary-foreground/10 flex flex-col items-center justify-center"><span className="text-3xl font-semibold text-accent">{event.day}</span><span className="text-xs opacity-70 mt-1">{event.month}</span></div>}<h4 className="text-base font-medium leading-snug mt-4 group-hover:underline">{event.title}</h4><p className="text-xs opacity-70 mt-2 flex items-center gap-1.5"><CalendarDays className="w-3 h-3 shrink-0" />{event.date || `${event.day} ${event.month}`}</p>{event.place && <p className="text-xs opacity-70 mt-1 flex items-center gap-1.5"><MapPin className="w-3 h-3 shrink-0" />{event.place}</p>}</Link></article>)}</div></ScrollRow></aside>
            </div>
          </div>
        </section>
        <section id="ministries" className="section-anchor max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="grid md:grid-cols-3 gap-8 mb-10"><div><p className="text-primary text-xs font-semibold mb-3">{home?.ministriesEyebrow}</p><h2 className="text-3xl md:text-4xl font-semibold">{home?.ministriesTitle}</h2></div><p className="story-copy text-muted-foreground leading-relaxed md:col-span-2 md:max-w-lg md:justify-self-end">{home?.ministriesText}</p></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-border">{ministryItems.map((item, index) => { const Icon = iconMap[item.data.icon] || ministries[index % ministries.length].icon; return <Link key={item.id} to={`/${item.kind === 'ministry' ? 'ministries' : 'departments'}/${item.id}`} className="py-7 px-2 md:px-5 border-b border-border flex items-center gap-4 hover:bg-secondary"><Icon className="w-6 h-6 shrink-0 text-primary" /><h3 className="font-semibold text-sm md:text-base">{item.data.title}</h3></Link>; })}</div>
        </section>
        <section id="about" className="section-anchor relative min-h-[440px] flex items-center">
          <img src={home?.aboutImage || photos.participant} alt="A participant at a church gathering" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 home-hero-shade" /><div className="relative max-w-7xl mx-auto w-full px-6 md:px-8 py-16 text-primary-foreground"><p className="text-accent text-xs font-semibold mb-4">{home?.aboutEyebrow}</p><h2 className="text-3xl md:text-5xl font-semibold leading-tight max-w-2xl">{home?.aboutTitle}</h2><p className="story-copy mt-5 max-w-xl leading-relaxed">{home?.aboutText}</p><Button asChild variant="outline" className="mt-7 bg-transparent border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground rounded-sm"><Link to={safeLink(home?.aboutLink || "/about")}>{home?.aboutButton}<ArrowRight /></Link></Button></div>
        </section>
        <section id="latest" className="section-anchor bg-secondary py-16 md:py-20" aria-labelledby="latest-heading">
          <div className="w-full min-w-0 px-6 md:px-8">
            <h2 id="latest-heading" className="text-3xl md:text-4xl font-semibold text-center leading-tight">{home?.latestTitle}</h2>
            <div className="flex justify-center gap-3 mt-4 mb-10"><Button asChild variant="link"><Link to="/news">{t('Habari zote', 'All News')}</Link></Button><Button asChild variant="link"><Link to="/news#events">{t('Matukio yote', 'All Events')}</Link></Button></div>
            <ScrollRow label={t('Mawasilisho ya hivi karibuni', 'Latest updates')}>
              <article className="bg-background border border-border rounded-md p-6 md:p-7 flex flex-col shrink-0 w-[85vw] sm:w-[26rem] lg:w-[42%] snap-start">
                <h3 className="text-xl font-semibold mb-6">{t('Habari za karibuni', 'Recent News')}</h3>
                <ul className="space-y-6 flex-1">{stories.map((story) => <li key={story.title}><Link to="/news" className="group flex gap-4"><img src={story.image} alt="" loading="lazy" className="w-20 h-20 shrink-0 rounded-sm object-cover" /><div className="min-w-0"><h4 className="text-sm font-semibold leading-relaxed group-hover:underline">{story.title}</h4><p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2"><CalendarDays className="w-3 h-3 shrink-0" />{story.date}</p></div></Link></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6"><Link to="/news">{t('Habari zote', 'All News')}<ArrowRight /></Link></Button>
              </article>
              <article className="bg-primary text-primary-foreground rounded-md p-6 md:p-8 flex flex-col shrink-0 w-[85vw] sm:w-[26rem] lg:w-[42%] snap-start">
                <p className="text-accent text-xs font-semibold mb-2">{t('IMANI KWA VITENDO', 'FAITH IN ACTION')}</p><h3 className="text-xl font-semibold mb-6">{t('Mapya katika huduma na jamii', 'Latest in Service & Community')}</h3>
                <ul className="space-y-6 flex-1">{[stories[1], stories[0], stories[2]].map((story) => story && <li key={story.title}><Link to="/news" className="group flex gap-4"><img src={story.image} alt="" loading="lazy" className="w-24 h-24 shrink-0 rounded-sm object-cover" /><div className="min-w-0"><p className="text-accent text-xs mb-1">{story.category}</p><h4 className="text-sm font-semibold leading-relaxed group-hover:underline">{story.title}</h4><p className="flex items-center gap-1.5 text-xs opacity-75 mt-2"><CalendarDays className="w-3 h-3 shrink-0" />{story.date}</p></div></Link></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6 text-primary-foreground"><Link to="/news">{t('Habari za jamii', 'Community News')}<ArrowRight /></Link></Button>
              </article>
              <article id="events" className="section-anchor bg-background border border-border rounded-md p-6 md:p-7 flex flex-col shrink-0 w-[85vw] sm:w-[26rem] lg:w-[42%] snap-start">
                <h3 className="text-xl font-semibold mb-6">{t('Matukio yajayo', 'Upcoming Events')}</h3>
                <ul className="space-y-6 flex-1">{events.map((event) => <li key={event.title} className="flex gap-4"><div className="w-16 h-20 shrink-0 bg-secondary rounded-sm flex flex-col items-center justify-center"><span className="text-2xl font-semibold text-primary">{event.day}</span><span className="text-xs text-muted-foreground mt-1">{event.month}</span></div><div><h4 className="text-sm font-semibold leading-relaxed"><Link to={`/events/${event.id}`} className="hover:underline">{event.title}</Link></h4><p className="text-xs text-muted-foreground mt-2">{event.date || `${event.day} ${event.month}`} </p><p className="text-xs text-muted-foreground mt-2 flex gap-1.5 items-center"><MapPin className="w-3 h-3 shrink-0" />{event.place}</p></div></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6"><Link to="/news#events">{t('Matukio yote', 'All Events')}<ArrowRight /></Link></Button>
              </article>
            </ScrollRow>
          </div>
        </section>
        <AllThingsNew />
        <section id="watch" className="section-anchor max-w-7xl mx-auto px-6 md:px-8 py-16 grid md:grid-cols-2 items-center gap-8 md:gap-14"><div className="relative aspect-[16/9] overflow-hidden"><img src={live?.image || home?.worshipImage || church} alt="A speaker sharing a message at church" loading="lazy" className="w-full h-full object-contain" /><div className="absolute inset-0 hero-shade" /><PlayCircle className="absolute left-6 bottom-6 w-12 h-12 text-primary-foreground" /></div><div><h2 className="text-3xl font-semibold">{home?.worshipTitle}</h2><p className="story-copy text-muted-foreground mt-4 leading-relaxed">{home?.worshipText}</p><Button asChild variant="link" className="px-0 mt-4"><Link to={safeLink(home?.worshipLink || "/live")}>{t('Tazama mtandaoni', 'Watch online')}<ArrowRight /></Link></Button></div></section>
        <PrayerSection content={prayer} />
        <section id="give" className="section-anchor bg-accent text-accent-foreground"><div className="max-w-7xl mx-auto px-6 md:px-8 py-12"><div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6"><div><h2 className="text-2xl md:text-3xl font-semibold">{home?.givingTitle}</h2><p className="mt-3 max-w-xl">{home?.givingText}</p></div><Button asChild className="rounded-sm shrink-0"><a href={safeLink(home?.givingLink || "/")} target="_blank" rel="noopener noreferrer">{home?.givingButton}<ArrowRight /></a></Button></div><div className="grid md:grid-cols-2 gap-8 mt-9 border-t border-current/25 pt-8">{[['bankDetailsTitle', 'bankDetailsText', 'bankDetailsImage'], ['mobileDetailsTitle', 'mobileDetailsText', 'mobileDetailsImage']].map(([title, text, image]) => <div key={text} className="min-w-0"><h3 className="text-xl font-semibold">{home?.[title]}</h3>{home?.[image] && <a href={home[image]} target="_blank" rel="noopener noreferrer" className="block mt-4"><img src={home[image]} alt={home[title]} loading="lazy" className="w-full h-auto object-contain rounded-sm" /></a>}<p className="mt-4 whitespace-pre-line break-words leading-relaxed">{home?.[text] || (!home?.[image] && !givingAccounts(home || {}, text === 'bankDetailsText' ? 'bank' : 'mobile').length && t('Maelezo ya akaunti bado hayajawekwa. Wasiliana nasi kabla ya kutuma mchango.', 'Account details have not been published yet. Contact us before sending a contribution.'))}</p>{givingAccounts(home || {}, text === 'bankDetailsText' ? 'bank' : 'mobile').map(account => <article key={account.prefix} className="mt-6 border-t border-current/25 pt-5"><h4 className="text-lg font-semibold break-words">{account.title}</h4>{account.image && <a href={account.image} target="_blank" rel="noopener noreferrer"><img src={account.image} alt={account.title} loading="lazy" className="mt-4 w-full h-auto object-contain rounded-sm" /></a>}{account.text && <p className="mt-3 whitespace-pre-line break-words">{account.text}</p>}</article>)}</div>)}</div>{home?.givingInstructionsText && <p className="mt-7 whitespace-pre-line break-words">{home.givingInstructionsText}</p>}{home?.givingContactText && <p className="mt-4 whitespace-pre-line break-words">{home.givingContactText}</p>}<Button asChild variant="link" className="px-0 mt-4"><Link to="/contacts">{t('Wasiliana nasi', 'Contact us')}<ArrowRight /></Link></Button></div></section>
        <section id="find-jesus" className="section-anchor relative overflow-hidden py-20 md:py-28" aria-labelledby="faith-heading">
          <img src={home?.faithImage || hero} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" />
          <div className="relative max-w-7xl mx-auto px-6 md:px-8 grid md:grid-cols-2 gap-10 md:gap-16 items-center text-primary-foreground">
            <div><h2 id="faith-heading" className="text-3xl md:text-4xl font-semibold leading-tight">{home?.faithTitle}</h2><p className="story-copy text-lg mt-5 leading-relaxed max-w-lg">{home?.faithText}</p></div>
            <div className="border-t border-primary-foreground/30">{faithItems.map((item) => <Button key={item.label} asChild variant="ghost" className="w-full h-auto min-h-14 py-4 px-0 justify-between whitespace-normal text-left rounded-none border-b border-primary-foreground/30 hover:bg-primary-foreground/10 hover:text-primary-foreground"><a href={item.href} {...(item.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><span>{item.label}</span><ArrowRight /></a></Button>)}</div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
