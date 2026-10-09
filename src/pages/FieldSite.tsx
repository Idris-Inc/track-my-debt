import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, HeartHandshake, CalendarDays, PlayCircle, Menu, X, ArrowRight, Users, BookOpen, Stethoscope, GraduationCap, Music, Baby, Mail, Phone, Facebook, Youtube, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import hero from '@/assets/ectf-hero.jpg';
import youth from '@/assets/ectf-youth.jpg';
import church from '@/assets/ectf-church.jpg';
import health from '@/assets/ectf-health.jpg';

const nav = [
  { label: 'About', href: '/about' },
  { label: 'Ministries', href: '#ministries' },
  { label: 'News', href: '/news' },
  { label: 'Events', href: '#events' },
  { label: 'Churches', href: '#churches' },
  { label: 'Give', href: '#give' },
];

const quick = [
  { icon: MapPin, title: 'Find a Church', text: 'Over 150 congregations from Tanga to Mtwara.' },
  { icon: PlayCircle, title: 'Watch Live', text: 'Sabbath worship every Saturday at 9:30 AM.' },
  { icon: CalendarDays, title: 'Upcoming Events', text: 'Camp meetings, retreats and evangelism.' },
  { icon: HeartHandshake, title: 'Give Online', text: 'Tithes and offerings via M-Pesa or bank.' },
];

const news = [
  { img: youth, tag: 'Youth', date: 'Oct 2, 2026', title: 'Pathfinders clean 12 km of Bagamoyo coastline', text: 'More than 400 young people joined a community service day across five districts.' },
  { img: health, tag: 'Health', date: 'Sep 24, 2026', title: 'Free health expo serves 2,300 people in Kilwa', text: 'Volunteer doctors and nurses offered screenings, counselling and healthy-living classes.' },
  { img: church, tag: 'Church Growth', date: 'Sep 12, 2026', title: 'New sanctuary dedicated in Mkuranga', text: 'Members celebrated the opening of a 600-seat church built over three years of giving.' },
];

const ministries = [
  { icon: Users, name: 'Youth & Pathfinders' },
  { icon: Baby, name: 'Children' },
  { icon: HeartHandshake, name: 'Women' },
  { icon: Stethoscope, name: 'Health' },
  { icon: GraduationCap, name: 'Education' },
  { icon: BookOpen, name: 'Sabbath School' },
  { icon: Music, name: 'Music' },
  { icon: MapPin, name: 'Evangelism' },
];

const events = [
  { d: '18', m: 'OCT', title: 'Field Youth Congress', place: 'Dar es Salaam' },
  { d: '01', m: 'NOV', title: 'Women’s Ministry Retreat', place: 'Tanga' },
  { d: '22', m: 'NOV', title: 'Coastal Evangelism Launch', place: 'Lindi' },
];

export default function FieldSite() {
  const [open, setOpen] = useState(false);
  return (
    <div className="ectf min-h-screen">
      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-20 flex items-center justify-between text-primary-foreground">
          <a href="#" className="flex items-center gap-3">
            <span className="w-10 h-10 border border-primary-foreground/60 grid place-items-center font-display text-xs font-bold">ECF</span>
            <span className="leading-tight">
              <span className="block font-display text-base font-bold">East-Coastal Tanzania Field</span>
              <span className="block text-[11px] uppercase tracking-[0.2em] opacity-80">Seventh-day Adventist Church</span>
            </span>
          </a>
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
            {nav.map(n => n.href.startsWith('/') ? <Link key={n.label} to={n.href} className="opacity-90 hover:opacity-100 hover:text-accent">{n.label}</Link> : <a key={n.label} href={n.href} className="opacity-90 hover:opacity-100 hover:text-accent">{n.label}</a>)}
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="#watch">Watch Live</a></Button>
          </nav>
          <Button variant="ghost" size="icon" className="lg:hidden text-primary-foreground hover:bg-primary-foreground/10" aria-label="Menu" onClick={() => setOpen(o => !o)}>{open ? <X /> : <Menu />}</Button>
        </div>
        {open && (
          <div className="lg:hidden mx-4 rounded-2xl bg-card text-card-foreground shadow-xl p-4 space-y-1">
            {nav.map(n => n.href.startsWith('/') ? <Link key={n.label} to={n.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-medium">{n.label}</Link> : <a key={n.label} href={n.href} onClick={() => setOpen(false)} className="block px-3 py-3 hover:bg-muted font-medium">{n.label}</a>)}
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative min-h-[680px] h-[82vh] max-h-[820px] flex items-end">
        <img src={hero} alt="Members worshipping on the Tanzanian coast at sunrise" width={1920} height={1088} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 hero-shade" />
        <div className="relative max-w-7xl mx-auto px-5 md:px-8 pb-16 md:pb-20 w-full text-primary-foreground">
          <p className="uppercase tracking-[0.3em] text-xs md:text-sm mb-5 opacity-90">Karibu · Welcome home</p>
          <h1 className="font-display text-4xl md:text-6xl font-bold max-w-4xl leading-[1.05]">East-Coastal Tanzania Field (ECF)</h1>
          <p className="story-copy mt-5 max-w-xl text-lg md:text-xl opacity-90">Sharing hope along the Indian Ocean coast through worship, health, education and service.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><a href="#churches">Find a church near you <ArrowRight className="w-4 h-4" /></a></Button>
            <Button asChild size="lg" variant="outline" className="border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/about">Who we are</Link></Button>
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 bg-card border-x border-b border-border">
          {quick.map(({ icon: Icon, title, text }) => (
            <a key={title} href="#" className="group p-7 border-b sm:border-r border-border last:border-r-0 hover:bg-secondary transition-colors">
              <Icon className="w-7 h-7 text-accent" />
              <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">Explore <ArrowRight className="w-4 h-4" /></span>
            </a>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="max-w-7xl mx-auto px-5 md:px-8 py-24 md:py-32 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <p className="text-accent font-semibold uppercase tracking-[0.2em] text-xs">Our mission</p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mt-4 leading-tight">Making disciples who reflect Christ in every coastal town.</h2>
          <p className="story-copy mt-6 text-muted-foreground leading-relaxed">The East-Coastal Tanzania Field serves members across Dar es Salaam, Pwani, Tanga, Lindi and Mtwara. Together we worship on the Sabbath, care for our communities and prepare for the soon return of Jesus.</p>
          <dl className="mt-10 grid grid-cols-3 gap-6">
            {[['150+', 'Churches'], ['48k', 'Members'], ['5', 'Regions']].map(([n, l]) => (
              <div key={l}><dt className="font-display text-4xl font-semibold text-primary">{n}</dt><dd className="text-sm text-muted-foreground mt-1">{l}</dd></div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          <img src={church} alt="Adventist church by the coast" loading="lazy" width={1024} height={768} className="rounded-3xl object-cover h-80 w-full col-span-2" />
          <img src={youth} alt="Pathfinders serving" loading="lazy" width={1024} height={768} className="rounded-3xl object-cover h-52 w-full" />
          <img src={health} alt="Health ministry volunteers" loading="lazy" width={1024} height={768} className="rounded-3xl object-cover h-52 w-full" />
        </div>
      </section>

      {/* News */}
      <section id="news" className="bg-secondary py-24">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-accent font-semibold uppercase tracking-[0.2em] text-xs">Stories</p>
              <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3">News from the Field</h2>
            </div>
            <Link to="/news" className="inline-flex items-center gap-2 font-semibold text-primary">All news <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {news.map((n, i) => (
              <article key={n.title} className={`group bg-card rounded-3xl overflow-hidden border border-border ${i === 0 ? 'md:col-span-2 md:grid md:grid-cols-2' : ''}`}>
                <div className="overflow-hidden"><img src={n.img} alt={n.title} loading="lazy" width={1024} height={768} className={`w-full object-cover group-hover:scale-105 transition-transform duration-700 ${i === 0 ? 'h-72 md:h-full' : 'h-56'}`} /></div>
                <div className={`p-7 ${i === 0 ? 'md:p-12 md:flex md:flex-col md:justify-center' : ''}`}>
                  <div className="flex items-center gap-3 text-xs"><span className="px-3 py-1 rounded-full bg-primary text-primary-foreground font-semibold">{n.tag}</span><span className="text-muted-foreground">{n.date}</span></div>
                  <h3 className={`font-display font-semibold mt-4 leading-snug ${i === 0 ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{n.title}</h3>
                  <p className="mt-3 text-muted-foreground text-sm leading-relaxed">{n.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Ministries */}
      <section id="ministries" className="max-w-7xl mx-auto px-5 md:px-8 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-accent font-semibold uppercase tracking-[0.2em] text-xs">Get involved</p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3">Ministries for every season of life</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {ministries.map(({ icon: Icon, name }) => (
            <a key={name} href="#" className="group p-6 rounded-2xl border border-border bg-card hover:bg-primary hover:text-primary-foreground transition-colors">
              <Icon className="w-7 h-7 text-accent" />
              <p className="mt-6 font-display text-lg font-semibold">{name}</p>
              <ArrowRight className="w-4 h-4 mt-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      </section>

      {/* Events + watch */}
      <section id="events" className="bg-ocean text-primary-foreground py-24">
        <div className="max-w-7xl mx-auto px-5 md:px-8 grid lg:grid-cols-2 gap-14">
          <div>
            <p className="text-accent font-semibold uppercase tracking-[0.2em] text-xs">Calendar</p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold mt-3">Upcoming events</h2>
            <ul className="mt-10 divide-y divide-primary-foreground/15">
              {events.map(e => (
                <li key={e.title} className="py-5 flex items-center gap-6">
                  <div className="text-center w-16 shrink-0"><p className="font-display text-4xl font-semibold">{e.d}</p><p className="text-xs tracking-widest text-accent">{e.m}</p></div>
                  <div className="flex-1"><p className="font-display text-xl">{e.title}</p><p className="text-sm opacity-70 flex items-center gap-1 mt-1"><MapPin className="w-3.5 h-3.5" />{e.place}</p></div>
                  <ArrowRight className="w-5 h-5 opacity-60" />
                </li>
              ))}
            </ul>
          </div>
          <div id="watch" className="rounded-3xl overflow-hidden relative min-h-[360px] flex items-end">
            <img src={church} alt="Sabbath worship" loading="lazy" width={1024} height={768} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 hero-shade" />
            <div className="relative p-8">
              <PlayCircle className="w-14 h-14 text-accent" />
              <h3 className="font-display text-3xl font-semibold mt-4">Join Sabbath worship live</h3>
              <p className="opacity-85 mt-2">Every Saturday, 9:30 AM East Africa Time, in Kiswahili and English.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Give */}
      <section id="give" className="max-w-7xl mx-auto px-5 md:px-8 py-24">
        <div className="rounded-[2rem] bg-accent text-accent-foreground p-10 md:p-16 grid md:grid-cols-2 gap-8 items-center">
          <div className="md:col-span-2">
            <h2 className="font-display text-4xl md:text-5xl font-semibold leading-tight">Your faithful giving carries the gospel further.</h2>
            <p className="mt-4 opacity-90 max-w-xl">Return tithe and offerings securely by mobile money or bank transfer.</p>
          </div>
          <a href="#" className="justify-self-start md:justify-self-end inline-flex items-center gap-2 px-7 py-4 rounded-full bg-card text-card-foreground font-semibold">Give now <ArrowRight className="w-4 h-4" /></a>
        </div>
      </section>

      {/* Footer */}
      <footer id="churches" className="bg-ocean text-primary-foreground">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-16 grid md:grid-cols-4 gap-10 text-sm">
          <div className="md:col-span-2">
            <p className="font-display text-2xl font-semibold">East-Coastal Tanzania Field (ECF)</p>
            <p className="mt-3 opacity-75 max-w-sm">Seventh-day Adventist Church · Southern Tanzania Union Mission · East-Central Africa Division</p>
            <div className="flex gap-3 mt-6">
              {[Facebook, Youtube, Instagram].map((I, i) => <a key={i} href="#" aria-label="Social link" className="w-10 h-10 rounded-full border border-primary-foreground/30 grid place-items-center hover:bg-primary-foreground/10"><I className="w-4 h-4" /></a>)}
            </div>
          </div>
          <div className="space-y-2 opacity-85">
            <p className="font-semibold opacity-100">Contact</p>
            <p className="flex gap-2"><MapPin className="w-4 h-4 shrink-0" />P.O. Box 0000, Dar es Salaam</p>
            <p className="flex gap-2"><Phone className="w-4 h-4" />+255 000 000 000</p>
            <p className="flex gap-2"><Mail className="w-4 h-4" />info@ectf.org</p>
          </div>
          <div className="space-y-2 opacity-85">
            <p className="font-semibold opacity-100">Quick links</p>
            {nav.map(n => n.href.startsWith('/') ? <Link key={n.label} to={n.href} className="block hover:underline">{n.label}</Link> : <a key={n.label} href={n.href} className="block hover:underline">{n.label}</a>)}
            <Link to="/app" className="block hover:underline">Staff portal</Link>
          </div>
        </div>
        <p className="text-center text-xs opacity-60 pb-8">© {new Date().getFullYear()} East-Coastal Tanzania Field. All rights reserved.</p>
      </footer>
    </div>
  );
}
