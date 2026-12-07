import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, CircleAlert, GraduationCap, HandHeart, Heart,
  LoaderCircle, Mail, MapPin, Menu, Phone, ShieldCheck, Sparkles, Users, X,
} from 'lucide-react';
import { SiteProvider, useSite } from './context/SiteContext';
import './index.css';

type Entry = {
  _id?: string; title: string; slug?: string; summary?: string; description?: string;
  category?: string; image?: string; location?: string; date?: string;
  targetAmount?: number; raisedAmount?: number; featured?: boolean;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const fallbackImage = '/images/community.svg';

// Icon sizes: one for inline text, one for icon tiles.
const ICON = 16;
const ICON_TILE = 20;

async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json() as Promise<T>;
}
async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Unable to send your information. Please try again.');
  return data as T;
}

function useEntryList(path: string, defaults: Entry[] = []) {
  const [items, setItems] = useState<Entry[]>(defaults);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    apiGet<Entry[]>(`/api/${path}`)
      .then((result) => { if (active && Array.isArray(result)) setItems(result); })
      .catch(() => undefined)
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [path]);
  return { items, loading };
}
function useEntries(path: string, defaults: Entry[] = []) { return useEntryList(path, defaults).items; }

/* ---------- Form helpers: one busy / success / error flow for every form ---------- */
type Status = { state: 'idle' | 'busy' | 'done' | 'error'; message: string };
function useSubmission() {
  const [status, setStatus] = useState<Status>({ state: 'idle', message: '' });
  const run = async (task: () => Promise<string>) => {
    setStatus({ state: 'busy', message: '' });
    try { setStatus({ state: 'done', message: await task() }); }
    catch (e) { setStatus({ state: 'error', message: e instanceof Error ? e.message : 'Something went wrong. Please try again.' }); }
  };
  return { status, busy: status.state === 'busy', run };
}
function FormStatus({ status }: { status: Status }) {
  return <div aria-live="polite">
    {status.state === 'error' && <p className="form-error" role="alert"><CircleAlert size={ICON} />{status.message}</p>}
    {status.state === 'done' && <p className="form-success"><CheckCircle2 size={ICON} />{status.message}</p>}
  </div>;
}
function SubmitButton({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  return <button className="button button-primary" disabled={busy} aria-busy={busy}>
    {busy ? <><LoaderCircle size={ICON} className="spin" />{busyLabel}</> : <>{label}<ArrowRight size={ICON} /></>}
  </button>;
}

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
}

function Brand() {
  const { general } = useSite();
  return <Link to="/" className="brand" aria-label="Sahayogi Sathi home">
    <img src="/images/logo.svg" alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
    <span><strong>{general.brandName}</strong><small>{general.brandTagline}</small></span>
  </Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const missionActive = ['/mission', '/impact'].includes(pathname) || pathname.startsWith('/programs') || pathname.startsWith('/events');

  useEffect(() => { setOpen(false); setMissionOpen(false); }, [pathname]);
  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 10);
    handle(); window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setMissionOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMissionOpen(false); setOpen(false); } };
    document.addEventListener('mousedown', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  return <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
    <div className="container header-inner"><Brand />
      <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About us</NavLink>
        <div ref={dropdownRef} className={`nav-dropdown ${missionOpen ? 'expanded' : ''} ${missionActive ? 'active' : ''}`}>
          <button type="button" className="nav-dropdown-toggle" onClick={() => setMissionOpen((value) => !value)} aria-expanded={missionOpen} aria-haspopup="true">
            Our work <ChevronDown size={ICON} className={missionOpen ? 'chevron-open' : ''} />
          </button>
          <div className="nav-dropdown-menu">
            <NavLink to="/mission">Our mission</NavLink>
            <NavLink to="/programs">Programmes</NavLink>
            <NavLink to="/events">Events</NavLink>
            <NavLink to="/impact">Impact</NavLink>
          </div>
        </div>
        <NavLink to="/gallery">Gallery</NavLink>
        <NavLink to="/volunteer">Volunteer</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <Link to="/donate" className="nav-cta">Donate</Link>
      </nav>
      <div className="header-actions">
        <button className="menu-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>
          {open ? <X size={ICON_TILE} /> : <Menu size={ICON_TILE} />}
        </button>
      </div>
    </div>
  </header>;
}

function Footer() {
  const { general } = useSite();
  const socials = [
    ['Facebook', general.facebookUrl], ['Instagram', general.instagramUrl],
    ['TikTok', general.tiktokUrl], ['LinkedIn', general.linkedinUrl],
  ].filter(([, url]) => url);
  return <footer className="site-footer">
    <div className="container footer-top">
      <div className="footer-brand"><Brand /><p>{general.footerText}</p></div>
      <div><h4>Our work</h4><Link to="/about">About us</Link><Link to="/mission">Mission</Link><Link to="/programs">Programmes</Link><Link to="/events">Events</Link><Link to="/impact">Impact</Link></div>
      <div><h4>Get involved</h4><Link to="/donate">Donate</Link><Link to="/volunteer">Volunteer</Link><Link to="/gallery">Gallery</Link>{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</div>
      <div><h4>Contact</h4><p><MapPin size={ICON} />{general.address}</p>{general.phone && <a href={`tel:${general.phone}`} className="tabular"><Phone size={ICON} />{general.phone}</a>}{general.email && <a href={`mailto:${general.email}`}><Mail size={ICON} />{general.email}</a>}<Link to="/contact">Send us a message</Link></div>
    </div>
    <div className="container footer-bottom"><span>{general.copyright}</span><span>Made in Nepal</span></div>
  </footer>;
}

function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  const { general } = useSite();
  useEffect(() => { document.title = `${title.replace(/\n/g, ' ')} · ${general.brandName}`; }, [title, general.brandName]);
  return <section className="page-intro"><div className="container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{lead && <p>{lead}</p>}</div></section>;
}

function SectionHeading({ eyebrow, title, lead, link, linkText }: { eyebrow: string; title: string; lead?: string; link?: string; linkText?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{lead && <p>{lead}</p>}</div>{link && <Link to={link} className="text-link">{linkText || 'See all'} <ArrowRight size={ICON} /></Link>}</div>;
}

const defaultPrograms: Entry[] = [
  { title: 'Handwashing station at Bhaktapur School', slug: 'handwashing-station-bhaktapur-school', category: 'Health & hygiene', summary: 'Supporting healthier school environments by improving access to handwashing facilities.', image: '/images/community.svg' },
  { title: 'Reusable sanitary pad distribution', slug: 'reusable-sanitary-pad-distribution', category: 'Health & dignity', summary: 'Promoting menstrual health, dignity and access to reusable menstrual products.', image: '/images/education.svg' },
];

function ImageFrame({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return <div className={`image-frame ${loaded ? 'is-loaded' : ''} ${className}`}><img src={!failed && src ? src : fallbackImage} alt={alt} onLoad={() => setLoaded(true)} onError={() => { setFailed(true); setLoaded(true); }} loading="lazy" /></div>;
}

function EntryCard({ item, type = 'program', featured = false }: { item: Entry; type?: string; featured?: boolean }) {
  return <article className={`entry-card ${featured ? 'featured' : ''}`}>
    <ImageFrame src={item.image} alt={item.title} className="entry-image" />
    <div className="entry-body">
      <div className="entry-meta"><span>{item.category || (type === 'event' ? 'Community event' : 'Our work')}</span>{type === 'event' && item.date && <span className="tabular">{item.date}</span>}</div>
      <h3>{item.title}</h3><p>{item.summary || item.description}</p>
      {item.location && <small className="location-line"><MapPin size={ICON} />{item.location}</small>}
    </div>
    {item.slug && <Link className="card-cover" to={`/${type === 'event' ? 'events' : 'programs'}/${item.slug}`} aria-label={`Read about ${item.title}`}><span className="card-arrow"><ArrowRight size={ICON_TILE} /></span></Link>}
  </article>;
}

function SkeletonCards({ count = 3 }: { count?: number }) {
  return <>{Array.from({ length: count }, (_, i) => <div key={i} className="skeleton skeleton-card" aria-hidden="true" />)}<span className="sr-only" role="status">Loading…</span></>;
}

function Home() {
  const { home, images } = useSite();
  const programs = useEntries('programs', defaultPrograms);
  const events = useEntries('events');
  const impact = useEntries('impact');
  const gallery = useEntries('gallery');
  const spotlight = programs.find((p) => p.featured) || programs[0];
  const galleryItems = gallery.length ? gallery : [
    { title: 'Children at Shree Balkalyan Basic School', image: '/images/cta.jpeg' },
    { title: 'Children in a hillside village', image: '/images/knowabout.jpg' },
    { title: 'A day out with the children', image: '/images/doanteforcause.jpg' },
  ];
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy">
        <span className="eyebrow">{home.eyebrow}</span>
        <h1>{home.title}</h1>
        <p>{home.lead}</p>
        <div className="hero-actions">
          <Link to="/donate" className="button button-primary">{home.primaryCta} <ArrowRight size={ICON} /></Link>
          <Link to="/programs" className="text-link">{home.secondaryCta} <ArrowRight size={ICON} /></Link>
        </div>
      </div>
      <div className="hero-visual">
        <ImageFrame src={images.hero} alt="Children with new school bags outside Shree Balkalyan Basic School" className="hero-photo" />
        {spotlight?.slug && <Link to={`/programs/${spotlight.slug}`} className="hero-feature">
          <span><small>Current project</small><b>{spotlight.title}</b></span><ArrowRight size={ICON_TILE} />
        </Link>}
      </div>
    </div></section>

    <section className="stats-band"><div className="container stats-grid">
      <div><b>{home.statOneValue}</b><span>{home.statOneLabel}</span></div>
      <div><b>{home.statTwoValue}</b><span>{home.statTwoLabel}</span></div>
      <div><b>{home.statThreeValue}</b><span>{home.statThreeLabel}</span></div>
    </div></section>

    <section className="section section-soft"><div className="container"><SectionHeading eyebrow="Programmes" title={home.missionTitle} lead={home.missionText} link="/programs" linkText="All programmes"/><div className="cards-grid">{programs.slice(0, 3).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} featured={i === 0} />)}</div></div></section>

    <section className="section"><div className="container two-col"><ImageFrame src={images.about} alt="A child from one of the communities we work with" className="about-photo"/><div className="about-copy"><span className="eyebrow">Who we are</span><h2>{home.aboutTitle}</h2><p>{home.aboutText}</p><Link to="/about" className="text-link">Read our story <ArrowRight size={ICON} /></Link></div></div></section>

    {events.length > 0 && <section className="section section-soft"><div className="container"><SectionHeading eyebrow="Events" title="Upcoming and recent gatherings." link="/events" linkText="All events"/><div className="events-grid">{events.slice(0, 2).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type="event" />)}</div></div></section>}

    {impact.length > 0 && <section className="impact-strip on-dark"><div className="container impact-inner"><div><span className="eyebrow">Impact</span><h2>{home.impactTitle}</h2></div><div className="impact-list">{impact.slice(0, 2).map((item) => <div key={item._id || item.title}><b>{item.title}</b><p>{item.summary}</p></div>)}</div><Link to="/impact" className="text-link">All impact stories <ArrowRight size={ICON} /></Link></div></section>}

    <section className="section"><div className="container"><SectionHeading eyebrow="Gallery" title="Recent photos from the field." link="/gallery" linkText="Open the gallery"/><div className="gallery-grid">{galleryItems.slice(0, 3).map((item, i) => <ImageFrame key={(item as Entry)._id || i} src={item.image} alt={item.title} className="gallery-tile" />)}</div></div></section>

    <CallToAction />
  </>;
}

function CallToAction() {
  const { home } = useSite();
  return <section className="cta-section on-dark"><div className="container cta-content"><h2>{home.ctaTitle}</h2><p>{home.ctaText}</p><div className="hero-actions"><Link to="/donate" className="button button-primary">Pledge support <ArrowRight size={ICON} /></Link><Link to="/volunteer" className="text-link">Volunteer with us <ArrowRight size={ICON} /></Link></div></div></section>;
}

function About() {
  const { about, images } = useSite();
  return <><PageIntro eyebrow="About us" title={about.title} lead={about.intro} />
    <section className="section"><div className="container two-col"><ImageFrame src={images.about} alt="A child from one of the communities we work with" className="story-image"/><div><span className="eyebrow">Our story</span><h2>{about.storyTitle}</h2><p className="body-large">{about.storyText}</p><blockquote className="quote-card"><p>{about.vision}</p><small>Our vision</small></blockquote></div></div></section>
    <section className="section section-soft"><div className="container vision-grid"><div><span className="eyebrow">Our mission</span><h2>Opportunity should never depend on circumstance.</h2></div><p>{about.mission}</p></div></section>
    <CallToAction /></>;
}

function Mission() {
  const { mission } = useSite();
  const areas = Array.isArray(mission.areas) ? mission.areas : [];
  const icons = [GraduationCap, Heart, Users, HandHeart];
  return <><PageIntro eyebrow="Our mission" title={mission.title} lead={mission.intro} /><section className="section"><div className="container focus-grid">{areas.map((area: any, i: number) => { const Icon = icons[i % icons.length]; return <article className="focus-card" key={area.title}><span className="icon-tile"><Icon size={ICON_TILE} /></span><h3>{area.title}</h3><p>{area.text}</p></article>; })}</div></section><CallToAction /></>;
}

function ListingPage({ kind, title, eyebrow, lead }: { kind: 'programs' | 'events' | 'impact' | 'gallery'; title: string; eyebrow: string; lead: string }) {
  const { items, loading } = useEntryList(kind, kind === 'programs' ? defaultPrograms : []);
  const pending = loading && items.length === 0;
  const empty = !loading && items.length === 0;
  const intro = <PageIntro eyebrow={eyebrow} title={title} lead={lead} />;
  if (kind === 'gallery') return <>{intro}<section className="section"><div className="container gallery-page-grid">{pending && <SkeletonCards />}{items.map((item, i) => <figure key={item._id || i}><ImageFrame src={item.image} alt={item.title} /><figcaption><b>{item.title}</b>{item.summary && <span>{item.summary}</span>}</figcaption></figure>)}{empty && <EmptyState text="Photos from our projects will appear here soon." />}</div></section></>;
  if (kind === 'impact') return <>{intro}<section className="section"><div className="container impact-cards">{pending && <SkeletonCards count={2} />}{items.map((item, i) => <article className="impact-card" key={item._id || i}><span className="eyebrow">{item.category || 'Impact'}</span><h3>{item.title}</h3><p>{item.summary || item.description}</p>{item.image && <ImageFrame src={item.image} alt={item.title} />}</article>)}{empty && <EmptyState text="We are gathering stories and updates from our work. Check back soon." />}</div></section></>;
  return <>{intro}<section className="section"><div className="container cards-grid">{pending && <SkeletonCards />}{items.map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type={kind === 'events' ? 'event' : 'program'} />)}{empty && <EmptyState text="New updates will be shared here soon." />}</div></section></>;
}

function EntryDetail({ kind }: { kind: 'programs' | 'events' }) {
  const { slug } = useParams();
  const defaults = kind === 'programs' ? defaultPrograms : [];
  const { items: entries, loading } = useEntryList(kind, defaults);
  const item = entries.find((entry) => entry.slug === slug);
  const label = kind === 'events' ? 'events' : 'programmes';
  const backLink = <Link className="text-link back-link" to={`/${kind}`}><ArrowLeft size={ICON} /> All {label}</Link>;
  if (!item && loading) return <><section className="page-intro" aria-busy="true"><div className="container"><div className="skeleton skeleton-line" /><div className="skeleton skeleton-title" /><span className="sr-only" role="status">Loading…</span></div></section><section className="section"><div className="container detail-layout"><div className="skeleton skeleton-card" /><div><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /></div></div></section></>;
  if (!item) return <><PageIntro eyebrow={kind === 'events' ? 'Events' : 'Programmes'} title="We couldn’t find that page." lead="This item may have been updated or is no longer published." /><section className="section"><div className="container">{backLink}</div></section></>;
  return <><PageIntro eyebrow={item.category || (kind === 'events' ? 'Community event' : 'Our work')} title={item.title} lead={item.summary || ''} /><section className="section"><div className="container detail-layout"><ImageFrame src={item.image} alt={item.title} className="detail-image" /><div className="detail-copy">{kind === 'events' && (item.date || item.location) && <p className="entry-meta tabular">{[item.date, item.location].filter(Boolean).join(' · ')}</p>}{item.description && <p className="body-large">{item.description}</p>}{backLink}</div></div></section><CallToAction /></>;
}

function EmptyState({ text }: { text: string }) { return <div className="empty-state"><Sparkles size={ICON_TILE} /><p>{text}</p></div>; }

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <div className="info-row"><span className="icon-tile">{icon}</span><div><b>{title}</b>{children}</div></div>;
}

function ContactForm({ type = 'General enquiry' }: { type?: string }) {
  const { contact } = useSite();
  const empty = { name: '', email: '', phone: '', message: '' };
  const [form, setForm] = useState(empty);
  const { status, busy, run } = useSubmission();
  const change = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    run(async () => { const r = await apiPost<{ reference: string }>('/api/enquiries', { ...form, type }); const name = form.name; setForm(empty); return `Thanks, ${name}. Your message was received. Reference: ${r.reference}.`; });
  };
  return <form className="form-card" onSubmit={submit}><div className="form-heading"><h2>Send a message</h2><p>We usually reply within a few days.</p></div>
    <div className="form-two"><label>Your name<input required value={form.name} onChange={change('name')} placeholder="Full name" autoComplete="name" /></label><label>Email address<input required type="email" value={form.email} onChange={change('email')} placeholder="you@example.com" autoComplete="email" /></label></div>
    <label>Phone number <span className="optional">Optional</span><input type="tel" className="tabular" value={form.phone} onChange={change('phone')} placeholder="98XXXXXXXX" autoComplete="tel" /></label>
    <label>Your message<textarea required rows={5} value={form.message} onChange={change('message')} placeholder="Tell us a little about your message…" /></label>
    <FormStatus status={status} />
    <SubmitButton busy={busy} label="Send message" busyLabel="Sending…" /><small className="privacy-note">{contact.formNote}</small>
  </form>;
}

function Contact() {
  const { general, contact } = useSite();
  return <><PageIntro eyebrow="Contact" title={contact.title} lead={contact.intro} /><section className="section"><div className="container contact-layout"><div className="contact-details">
    <p>We welcome questions, ideas, partnerships and conversations about how to support our community.</p>
    <InfoRow icon={<MapPin size={ICON_TILE} />} title="Find us"><span>{general.officeAddress || general.address}</span></InfoRow>
    {general.email && <InfoRow icon={<Mail size={ICON_TILE} />} title="Email"><a href={`mailto:${general.email}`}>{general.email}</a></InfoRow>}
    {general.phone && <InfoRow icon={<Phone size={ICON_TILE} />} title="Call"><a className="tabular" href={`tel:${general.phone}`}>{general.phone}</a></InfoRow>}
  </div><ContactForm /></div></section></>;
}

const AMOUNTS = ['500', '1000', '2500', '5000'];
const formatNpr = (n: string | number) => `Rs. ${Number(n).toLocaleString('en-IN')}`;

function Donate() {
  const [amount, setAmount] = useState('1000');
  const empty = { name: '', email: '', phone: '', purpose: 'General support', message: '' };
  const [form, setForm] = useState(empty);
  const { status, busy, run } = useSubmission();
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = (e: FormEvent) => { e.preventDefault(); run(async () => { const data = await apiPost<{ reference: string; message: string }>('/api/donations', { ...form, amount: Number(amount) }); setForm(empty); return `${data.message} Reference: ${data.reference}.`; }); };
  return <><PageIntro eyebrow="Donate" title="Pledge support for a school or community project." lead="Share your pledge and our team will contact you to coordinate the next steps." /><section className="section"><div className="container donate-layout"><div className="contact-details">
    <h2>Support people, not just projects.</h2>
    <p>Choose an amount to pledge. Our team will contact you to confirm the contribution and the most suitable way to complete it.</p>
    <InfoRow icon={<ShieldCheck size={ICON_TILE} />} title="Pledge only, no online payment"><span>This form records your pledge. We follow up personally to complete it.</span></InfoRow>
  </div>
    <form className="form-card" onSubmit={submit}><div className="form-heading"><h2>Make a donation pledge</h2><p>All amounts are in Nepalese rupees (NPR).</p></div>
      <fieldset className="form-group"><legend className="field-label">Choose an amount</legend><div className="amount-options">{AMOUNTS.map((n) => <button type="button" aria-pressed={amount === n} className={amount === n ? 'selected' : ''} onClick={() => setAmount(n)} key={n}>{formatNpr(n)}</button>)}</div>
        <label>Or enter another amount<input type="number" inputMode="numeric" className="tabular" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label></fieldset>
      <fieldset className="form-group"><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} autoComplete="name" /></label><label>Email address<input type="email" value={form.email} onChange={update('email')} autoComplete="email" /></label></div><label>Phone number<input type="tel" className="tabular" value={form.phone} onChange={update('phone')} placeholder="98XXXXXXXX" autoComplete="tel" /></label></fieldset>
      <label>Contribution purpose<select value={form.purpose} onChange={update('purpose')}><option>General support</option><option>Education support</option><option>Health & dignity</option><option>Youth empowerment</option><option>Community relief</option></select></label>
      <label>Message <span className="optional">Optional</span><textarea rows={3} value={form.message} onChange={update('message')} /></label>
      <FormStatus status={status} />
      <SubmitButton busy={busy} label={amount && Number(amount) > 0 ? `Pledge ${formatNpr(amount)}` : 'Submit pledge'} busyLabel="Submitting…" />
    </form>
  </div></section></>;
}

function Volunteer() {
  const empty = { name: '', email: '', phone: '', interest: 'Community activities', availability: '', message: '' };
  const [form, setForm] = useState(empty);
  const { status, busy, run } = useSubmission();
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = (e: FormEvent) => { e.preventDefault(); run(async () => { const data = await apiPost<{ reference: string }>('/api/volunteers', form); setForm(empty); return `Thank you for stepping forward. Your application reference is ${data.reference}.`; }); };
  return <><PageIntro eyebrow="Volunteer" title="Volunteer your time at events, schools and outreach." lead="Tell us how you would like to get involved and we’ll find a fit."/><section className="section"><div className="container contact-layout"><div className="contact-details">
    <h2>There is a place for you here.</h2>
    <p>Whether you have a few hours, a practical skill or a fresh idea, we would love to learn more about how you can contribute.</p>
    <InfoRow icon={<Users size={ICON_TILE} />} title="Work with a community"><span>Meet people who care about creating positive change.</span></InfoRow>
    <InfoRow icon={<Sparkles size={ICON_TILE} />} title="Learn by doing"><span>Build experience while supporting meaningful work.</span></InfoRow>
    <InfoRow icon={<Heart size={ICON_TILE} />} title="Make your time count"><span>Contribute in ways that fit your interests and availability.</span></InfoRow>
  </div><form className="form-card" onSubmit={submit}><div className="form-heading"><h2>Volunteer application</h2><p>Share a few details and we’ll be in touch.</p></div>
    <fieldset className="form-group"><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} autoComplete="name" /></label><label>Email address<input required type="email" value={form.email} onChange={update('email')} autoComplete="email" /></label></div><label>Phone number<input type="tel" className="tabular" value={form.phone} onChange={update('phone')} autoComplete="tel" /></label></fieldset>
    <fieldset className="form-group"><label>Area of interest<select value={form.interest} onChange={update('interest')}><option>Community activities</option><option>Education support</option><option>Health & dignity</option><option>Events & outreach</option><option>Communications & design</option><option>Fundraising & partnerships</option></select></label><label>Availability<input value={form.availability} onChange={update('availability')} placeholder="Weekends, evenings, flexible…" /></label></fieldset>
    <label>Tell us about yourself<textarea rows={4} value={form.message} onChange={update('message')} /></label>
    <FormStatus status={status} />
    <SubmitButton busy={busy} label="Send application" busyLabel="Submitting…" />
  </form></div></section></>;
}

function AppShell({ children }: { children: ReactNode }) {
  return <><a className="skip-link" href="#main">Skip to content</a><ScrollReset /><Header /><main id="main">{children}</main><Footer /></>;
}

export default function App() {
  return <BrowserRouter><SiteProvider><AppShell><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/mission" element={<Mission />} />
    <Route path="/programs" element={<ListingPage kind="programs" eyebrow="Programmes" title="Our programmes in schools and communities." lead="Explore the areas where we work with communities to create opportunities and respond to everyday needs." />} />
    <Route path="/programs/:slug" element={<EntryDetail kind="programs" />} />
    <Route path="/events" element={<ListingPage kind="events" eyebrow="Events" title="Upcoming events and past gatherings." lead="See what is happening across our community and find a way to take part." />} />
    <Route path="/events/:slug" element={<EntryDetail kind="events" />} />
    <Route path="/gallery" element={<ListingPage kind="gallery" eyebrow="Gallery" title="Photos from our projects and events." lead="The people, partnerships and everyday moments behind our work." />} />
    <Route path="/impact" element={<ListingPage kind="impact" eyebrow="Impact" title="Results and stories from our work." lead="Updates that show what happens when people, ideas and resources come together." />} />
    <Route path="/donate" element={<Donate />} />
    <Route path="/volunteer" element={<Volunteer />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="*" element={<Home />} />
  </Routes></AppShell></SiteProvider></BrowserRouter>;
}
