import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, GraduationCap, HeartHandshake, MapPin, Music, PlayCircle, Search, Stethoscope, Users, Baby } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChurchHeader from '@/components/church/ChurchHeader';
import hero from '@/assets/ectf-hero.jpg';
import youth from '@/assets/ectf-youth.jpg';
import church from '@/assets/ectf-church.jpg';
import health from '@/assets/ectf-health.jpg';

const slides = [
  { image: hero, alt: 'A coastal congregation gathered in worship', eyebrow: 'Karibu · Welcome home', title: 'East-Coastal Tanzania Field (ECF)', text: 'Sharing hope along the Indian Ocean coast.', label: 'Discover our mission', href: '/about', caption: 'A community of faith. A life of service.', detail: 'Worship, belong and grow with us.' },
  { image: youth, alt: 'Young people serving their coastal community', eyebrow: 'Faith in action', title: 'Young people. Lasting impact.', text: 'Growing in faith, serving our neighbours and sharing the hope of Jesus.', label: 'Explore our ministries', href: '#ministries', caption: 'Our youth, serving with purpose.', detail: 'Discover Youth & Pathfinders.' },
  { image: health, alt: 'Health volunteers caring for the community', eyebrow: 'Love your neighbour', title: 'Compassion that reaches beyond our walls.', text: 'Bringing people together through health, education and community service.', label: 'Stories from the Field', href: '/news', caption: 'Sharing hope through practical care.', detail: 'Faith at work in our communities.' },
];
const stories = [
  { image: youth, category: 'Youth', date: 'October 2, 2026', title: 'Pathfinders clean 12 km of Bagamoyo coastline', text: 'More than 400 young people joined a community service day across five districts.' },
  { image: health, category: 'Health', date: 'September 24, 2026', title: 'Free health expo serves 2,300 people in Kilwa', text: 'Volunteer doctors and nurses offered screenings, counselling and healthy-living classes.' },
  { image: church, category: 'Church growth', date: 'September 12, 2026', title: 'New sanctuary dedicated in Mkuranga', text: 'Members celebrated the opening of a 600-seat church built over three years of giving.' },
];
const ministries = [
  { icon: Users, name: 'Youth & Pathfinders' }, { icon: Baby, name: 'Children' },
  { icon: HeartHandshake, name: 'Women' }, { icon: Stethoscope, name: 'Health' },
  { icon: GraduationCap, name: 'Education' }, { icon: BookOpen, name: 'Sabbath School' },
  { icon: Music, name: 'Music' }, { icon: MapPin, name: 'Evangelism' },
];
const events = [
  { day: '18', month: 'OCT', title: 'Field Youth Congress', place: 'Dar es Salaam' },
  { day: '01', month: 'NOV', title: 'Women’s Ministry Retreat', place: 'Tanga' },
  { day: '22', month: 'NOV', title: 'Coastal Evangelism Launch', place: 'Lindi' },
];
const shortcuts = [
  { icon: MapPin, label: 'Find a church', href: '#churches' },
  { icon: PlayCircle, label: 'Sabbath worship', href: '#watch' },
  { icon: CalendarDays, label: 'Upcoming events', href: '#events' },
  { icon: HeartHandshake, label: 'Tithes & offerings', href: '#give' },
];
const resources = [
  { name: 'About ECF', href: '/about', terms: 'mission beliefs jesus faith church' },
  { name: 'News from the Field', href: '/news', terms: 'stories youth health community' },
  { name: 'Ministries', href: '#ministries', terms: 'children women education music sabbath school pathfinders' },
  { name: 'Upcoming events', href: '#events', terms: 'calendar congress retreat evangelism' },
  { name: 'Find a church', href: '#churches', terms: 'directory worship congregation' },
];
const faithLinks = [
  { label: 'Find answers', href: 'https://www.adventist.org/jesus/' },
  { label: 'Understand the Bible', href: 'https://www.adventist.org/bible/' },
  { label: 'What do Adventists believe?', href: 'https://www.adventist.org/beliefs/' },
  { label: 'Ask for prayer', href: 'https://www.adventist.org/prayer/' },
];

export default function FieldSite() {
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const slide = slides[active];
  if (!slide) return null;
  const results = resources.filter((item) => `${item.name} ${item.terms}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="ectf min-h-screen bg-background">
      <div className="relative">
        <ChurchHeader floating />
        <section className="home-hero relative flex items-center overflow-hidden" aria-label="Welcome to ECF">
          <img key={slide.image} src={slide.image} alt={slide.alt} width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 home-hero-shade" />
          <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-24 text-primary-foreground">
            <p className="text-xs md:text-sm font-semibold mb-5">{slide.eyebrow}</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.12] max-w-3xl">{slide.title}</h1>
            <p className="story-copy text-lg md:text-xl leading-relaxed max-w-xl mt-6">{slide.text}</p>
            <Button asChild size="lg" className="mt-8 rounded-sm bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to={slide.href}>{slide.label}<ArrowRight /></Link>
            </Button>
          </div>
          <div className="absolute bottom-6 inset-x-6 md:inset-x-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-3 text-primary-foreground" aria-label="Featured slides">
              <span className="text-xs tabular-nums mr-2">0{active + 1} / 03</span>
              {slides.map((item, index) => <Button key={item.title} variant="ghost" size="icon" className="h-9 w-9 hover:bg-primary-foreground/10" aria-label={`Show slide ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)}><span className={`block h-1 w-6 ${active === index ? 'bg-accent' : 'bg-primary-foreground/40'}`} /></Button>)}
              <Button variant="ghost" size="icon" title="Previous slide" aria-label="Previous slide" className="hover:bg-primary-foreground/10" onClick={() => setActive((active + slides.length - 1) % slides.length)}><ArrowLeft /></Button>
              <Button variant="ghost" size="icon" title="Next slide" aria-label="Next slide" className="hover:bg-primary-foreground/10" onClick={() => setActive((active + 1) % slides.length)}><ArrowRight /></Button>
            </div>
            <div className="hidden sm:flex items-center gap-4 bg-card text-card-foreground p-3 rounded-md max-w-md">
              <img src={slide.image} alt="" className="h-12 w-16 object-cover rounded-sm" />
              <div><p className="text-sm font-semibold">{slide.caption}</p><p className="text-xs text-muted-foreground mt-1">{slide.detail}</p></div>
            </div>
          </div>
        </section>
      </div>
      <main>
        <section className="bg-secondary border-b border-border" aria-label="Quick links">
          <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 px-5 md:px-8">
            {shortcuts.map(({ icon: Icon, label, href }) => <Button key={label} asChild variant="ghost" className="h-auto min-h-24 justify-start whitespace-normal rounded-none border-b lg:border-b-0 border-border py-5 px-3 md:px-6 text-primary hover:bg-background"><Link to={href}><Icon className="text-primary" /><span className="flex-1 text-left font-semibold">{label}</span><ArrowRight className="opacity-50" /></Link></Button>)}
          </div>
        </section>
        <section className="px-6 py-14 md:py-16 max-w-3xl mx-auto text-center" aria-label="Search ECF">
          <h2 className="text-2xl md:text-3xl font-semibold">What are you looking for?</h2>
          <div className="relative mt-6"><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><input type="search" aria-label="Search ECF pages and resources" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a ministry, story, event or church…" className="w-full h-14 rounded-sm border border-border bg-background pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" /></div>
          {query.trim() ? <div className="mt-3 border border-border text-left" aria-live="polite">{results.length ? results.map((item) => <Button key={item.name} asChild variant="ghost" className="w-full justify-between rounded-none"><Link to={item.href}>{item.name}<ArrowRight /></Link></Button>) : <p className="p-4 text-sm text-muted-foreground">No matches found.</p>}</div> : <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-4">{[{ name: 'Our beliefs', href: '/about' }, { name: 'Find a church', href: '#churches' }, { name: 'Youth & Pathfinders', href: '#ministries' }].map((item) => <Link key={item.name} to={item.href} className="text-xs text-muted-foreground underline underline-offset-4 hover:text-primary">{item.name}</Link>)}</div>}
        </section>
        <section id="news" className="section-anchor bg-primary text-primary-foreground py-14 md:py-20">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="flex flex-wrap justify-between items-end gap-4 mb-9"><div><p className="text-accent text-xs font-semibold mb-3">FAITH IN ACTION</p><h2 className="text-3xl md:text-4xl font-semibold">Spotlight from the Field</h2></div><Button asChild variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10"><Link to="/news">All news<ArrowRight /></Link></Button></div>
            <div className="grid md:grid-cols-3 gap-7">{stories.map((story) => <article key={story.title} className="group"><Link to="/news" className="block"><div className="overflow-hidden"><img src={story.image} alt={story.title} loading="lazy" width={1024} height={768} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div><p className="text-xs text-accent mt-5 font-semibold">{story.category} · {story.date}</p><h3 className="text-xl lg:text-2xl font-semibold leading-snug mt-3 group-hover:underline underline-offset-4">{story.title}</h3><p className="story-copy text-sm leading-relaxed mt-3 opacity-85">{story.text}</p><span className="inline-flex gap-2 items-center mt-5 text-sm font-semibold">Read more<ArrowRight className="w-4 h-4" /></span></Link></article>)}</div>
          </div>
        </section>
        <section id="ministries" className="section-anchor max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="grid md:grid-cols-3 gap-8 mb-10"><div><p className="text-primary text-xs font-semibold mb-3">GROW · CONNECT · SERVE</p><h2 className="text-3xl md:text-4xl font-semibold">Explore our ministries</h2></div><p className="story-copy text-muted-foreground leading-relaxed md:col-span-2 md:max-w-lg md:justify-self-end">A place for every generation to grow in faith and share their gifts. Together, we put the love of Christ into practice.</p></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-border">{ministries.map(({ icon: Icon, name }) => <div key={name} className="py-7 px-2 md:px-5 border-b border-border flex items-center gap-4"><Icon className="w-6 h-6 shrink-0 text-primary" /><h3 className="font-semibold text-sm md:text-base">{name}</h3></div>)}</div>
        </section>
        <section id="about" className="section-anchor relative min-h-[440px] flex items-center">
          <img src={church} alt="An Adventist church on the Tanzanian coast" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 home-hero-shade" /><div className="relative max-w-7xl mx-auto w-full px-6 md:px-8 py-16 text-primary-foreground"><p className="text-accent text-xs font-semibold mb-4">ONE FAITH. ONE MISSION.</p><h2 className="text-3xl md:text-5xl font-semibold leading-tight max-w-2xl">Reflecting Christ in every coastal community.</h2><p className="story-copy mt-5 max-w-xl leading-relaxed">Together we worship on the Sabbath, care for our communities and prepare for the soon return of Jesus.</p><Button asChild variant="outline" className="mt-7 bg-transparent border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground rounded-sm"><Link to="/about">Who we are<ArrowRight /></Link></Button></div>
        </section>
        <section id="latest" className="section-anchor bg-secondary py-16 md:py-20" aria-labelledby="latest-heading">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <h2 id="latest-heading" className="text-3xl md:text-4xl font-semibold text-center leading-tight">The Latest from East-Coastal Tanzania Field</h2>
            <div className="flex justify-center gap-3 mt-4 mb-10"><Button asChild variant="link"><Link to="/news">All News</Link></Button><Button asChild variant="link"><a href="#events">All Events</a></Button></div>
            <div className="grid lg:grid-cols-[1fr_1.3fr_1fr] gap-5 items-stretch">
              <article className="bg-background border border-border rounded-md p-6 md:p-7 flex flex-col">
                <h3 className="text-xl font-semibold mb-6">Recent News</h3>
                <ul className="space-y-6 flex-1">{stories.map((story) => <li key={story.title}><Link to="/news" className="group flex gap-4"><img src={story.image} alt="" loading="lazy" className="w-20 h-20 shrink-0 rounded-sm object-cover" /><div className="min-w-0"><h4 className="text-sm font-semibold leading-relaxed group-hover:underline">{story.title}</h4><p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2"><CalendarDays className="w-3 h-3 shrink-0" />{story.date}</p></div></Link></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6"><Link to="/news">All News<ArrowRight /></Link></Button>
              </article>
              <article className="bg-primary text-primary-foreground rounded-md p-6 md:p-8 flex flex-col">
                <p className="text-accent text-xs font-semibold mb-2">FAITH IN ACTION</p><h3 className="text-xl font-semibold mb-6">Latest in Service & Community</h3>
                <ul className="space-y-6 flex-1">{[stories[1], stories[0], stories[2]].map((story) => story && <li key={story.title}><Link to="/news" className="group flex gap-4"><img src={story.image} alt="" loading="lazy" className="w-24 h-24 shrink-0 rounded-sm object-cover" /><div className="min-w-0"><p className="text-accent text-xs mb-1">{story.category}</p><h4 className="text-sm font-semibold leading-relaxed group-hover:underline">{story.title}</h4><p className="flex items-center gap-1.5 text-xs opacity-75 mt-2"><CalendarDays className="w-3 h-3 shrink-0" />{story.date}</p></div></Link></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6 text-primary-foreground"><Link to="/news">Community News<ArrowRight /></Link></Button>
              </article>
              <article id="events" className="section-anchor bg-background border border-border rounded-md p-6 md:p-7 flex flex-col">
                <h3 className="text-xl font-semibold mb-6">Upcoming Events</h3>
                <ul className="space-y-6 flex-1">{events.map((event) => <li key={event.title} className="flex gap-4"><div className="w-16 h-20 shrink-0 bg-secondary rounded-sm flex flex-col items-center justify-center"><span className="text-2xl font-semibold text-primary">{event.day}</span><span className="text-xs text-muted-foreground mt-1">{event.month}</span></div><div><h4 className="text-sm font-semibold leading-relaxed">{event.title}</h4><p className="text-xs text-muted-foreground mt-2">{event.month === 'OCT' ? 'October' : 'November'} {event.day}, 2026</p><p className="text-xs text-muted-foreground mt-2 flex gap-1.5 items-center"><MapPin className="w-3 h-3 shrink-0" />{event.place}</p></div></li>)}</ul>
                <Button asChild variant="link" className="self-start px-0 mt-6"><a href="#events">All Events<ArrowRight /></a></Button>
              </article>
            </div>
          </div>
        </section>
        <section id="watch" className="section-anchor max-w-7xl mx-auto px-6 md:px-8 py-16 grid md:grid-cols-2 items-center gap-8 md:gap-14"><div className="relative aspect-[16/9] overflow-hidden"><img src={church} alt="A church ready for Sabbath worship" loading="lazy" className="w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" /><PlayCircle className="absolute left-6 bottom-6 w-12 h-12 text-primary-foreground" /></div><div><h2 className="text-3xl font-semibold">Join Sabbath worship</h2><p className="story-copy text-muted-foreground mt-4 leading-relaxed">A time to pause, worship and grow together in God’s word.</p><Button asChild variant="link" className="px-0 mt-4"><a href="https://www.adventist.org/find-a-church/" target="_blank" rel="noopener noreferrer">Find a congregation<ArrowRight /></a></Button></div></section>
        <section id="give" className="section-anchor bg-accent text-accent-foreground"><div className="max-w-7xl mx-auto px-6 md:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"><div><h2 className="text-2xl md:text-3xl font-semibold">Your giving carries hope further.</h2><p className="mt-3 max-w-xl">Faithful stewardship supports worship, ministry and community service.</p></div><Button asChild className="rounded-sm shrink-0"><a href="https://www.adventist.org/stewardship/" target="_blank" rel="noopener noreferrer">Explore stewardship<ArrowRight /></a></Button></div></section>
        <section id="find-jesus" className="section-anchor relative overflow-hidden py-20 md:py-28" aria-labelledby="faith-heading">
          <img src={hero} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 hero-shade" />
          <div className="relative max-w-7xl mx-auto px-6 md:px-8 grid md:grid-cols-2 gap-10 md:gap-16 items-center text-primary-foreground">
            <div><h2 id="faith-heading" className="text-3xl md:text-4xl font-semibold leading-tight">Searching for something more?</h2><p className="story-copy text-lg mt-5 leading-relaxed max-w-lg">Find Jesus in the Seventh-day Adventist Church.</p></div>
            <div className="border-t border-primary-foreground/30">{faithLinks.map((item) => <Button key={item.label} asChild variant="ghost" className="w-full h-auto min-h-14 py-4 px-0 justify-between whitespace-normal text-left rounded-none border-b border-primary-foreground/30 hover:bg-primary-foreground/10 hover:text-primary-foreground"><a href={item.href} target="_blank" rel="noopener noreferrer"><span>{item.label}</span><ArrowRight /></a></Button>)}</div>
          </div>
        </section>
      </main>
      <footer id="churches" className="section-anchor bg-background"><div className="max-w-7xl mx-auto px-6 md:px-8 py-14 grid md:grid-cols-2 lg:grid-cols-3 gap-10"><div><p className="text-2xl font-semibold">East-Coastal Tanzania Field</p><p className="text-sm text-muted-foreground mt-3">Seventh-day Adventist Church</p><p className="story-copy mt-5 text-sm text-muted-foreground">Sharing faith, hope and wholeness.</p></div><div><h2 className="font-semibold mb-4">Connect with ECF</h2><div className="grid grid-cols-2 gap-3 text-sm"><Link to="/about" className="hover:underline">About us</Link><Link to="/news" className="hover:underline">News & stories</Link><a href="#ministries" className="hover:underline">Ministries</a><a href="#events" className="hover:underline">Events</a></div></div><div><h2 className="font-semibold mb-4">Find your community</h2><Button asChild variant="outline" className="rounded-sm"><a href="https://www.adventist.org/find-a-church/" target="_blank" rel="noopener noreferrer">Adventist church directory<ArrowRight /></a></Button></div></div><div className="max-w-7xl mx-auto px-6 md:px-8 py-6 border-t border-border flex flex-wrap justify-between gap-4 text-xs text-muted-foreground"><p>© {new Date().getFullYear()} East-Coastal Tanzania Field (ECF)</p><Link to="/app" className="hover:text-primary">Staff portal</Link></div></footer>
    </div>
  );
}
