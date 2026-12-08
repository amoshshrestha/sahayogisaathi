import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2, ChevronDown, CircleAlert, GraduationCap, HandHeart, Heart, Instagram,
  LoaderCircle, Mail, MapPin, Menu, Phone, ShieldCheck, Sparkles, Users, X,
} from 'lucide-react';
import { API_URL, SiteProvider, fillTemplate, mediaUrl, useSite } from './context/SiteContext';
import './index.css';

type Entry = {
  _id?: string; title: string; slug?: string; summary?: string; description?: string;
  category?: string; image?: string; location?: string; date?: string;
  targetAmount?: number; raisedAmount?: number; featured?: boolean;
};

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

function useEntryList(path: string) {
  const [items, setItems] = useState<Entry[]>([]);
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
function useEntries(path: string) { return useEntryList(path).items; }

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
    {busy ? <><LoaderCircle size={ICON} className="spin" />{busyLabel}</> : <>{label}</>}
  </button>;
}

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
}

function Brand() {
  const { general } = useSite();
  return <Link to="/" className="brand" aria-label={`${general.brandName} home`}>
    {general.logo && <img key={general.logo} src={mediaUrl(general.logo)} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />}
    <span><strong>{general.brandName}</strong>{general.brandTagline && <small>{general.brandTagline}</small>}</span>
  </Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { navigation: nav } = useSite();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const missionActive = ['/mission', '/impact', '/volunteer'].includes(pathname) || pathname.startsWith('/programs') || pathname.startsWith('/events');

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
        <NavLink to="/" end>{nav.home}</NavLink>
        <NavLink to="/about">{nav.about}</NavLink>
        <NavLink to="/gallery">{nav.gallery}</NavLink>
        <div ref={dropdownRef} className={`nav-dropdown ${missionOpen ? 'expanded' : ''} ${missionActive ? 'active' : ''}`}>
          <button type="button" className="nav-dropdown-toggle" onClick={() => setMissionOpen((value) => !value)} aria-expanded={missionOpen} aria-haspopup="true">
            {nav.ourWork} <ChevronDown size={ICON} className={missionOpen ? 'chevron-open' : ''} />
          </button>
          <div className="nav-dropdown-menu">
            <NavLink to="/mission">{nav.mission}</NavLink>
            <NavLink to="/programs">{nav.programs}</NavLink>
            <NavLink to="/events">{nav.events}</NavLink>
            <NavLink to="/impact">{nav.impact}</NavLink>
            <NavLink to="/volunteer">{nav.volunteer}</NavLink>
          </div>
        </div>
        <Link to="/donate" className="nav-cta">{nav.donate}</Link>
      </nav>
      <div className="header-actions">
        <button className="menu-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>
          {open ? <X size={ICON_TILE} /> : <Menu size={ICON_TILE} />}
        </button>
      </div>
    </div>
  </header>;
}

type LegalLink = { slug: string; title: string };

function Footer() {
  const { general, navigation: nav } = useSite();
  const [legalLinks, setLegalLinks] = useState<LegalLink[]>([]);
  useEffect(() => {
    apiGet<LegalLink[]>('/api/legal-pages').then((list) => { if (Array.isArray(list)) setLegalLinks(list); }).catch(() => undefined);
  }, []);
  const socials = [
    ['Facebook', general.facebookUrl], ['Instagram', general.instagramUrl],
    ['TikTok', general.tiktokUrl], ['LinkedIn', general.linkedinUrl],
  ].filter(([, url]) => url);
  return <footer className="site-footer">
    <div className="container footer-top">
      <div className="footer-brand"><Brand /><p>{general.footerText}</p></div>
      <div><h4>{general.footerWorkTitle}</h4><Link to="/about">{nav.about}</Link><Link to="/mission">{nav.mission}</Link><Link to="/programs">{nav.programs}</Link><Link to="/events">{nav.events}</Link><Link to="/impact">{nav.impact}</Link></div>
      <div><h4>{general.footerInvolvedTitle}</h4><Link to="/donate">{nav.donate}</Link><Link to="/volunteer">{nav.volunteer}</Link><Link to="/gallery">{nav.gallery}</Link>{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</div>
      <div><h4>{general.footerContactTitle}</h4>{general.address && <p><MapPin size={ICON} />{general.address}</p>}{general.phone && <a href={`tel:${general.phone}`} className="tabular"><Phone size={ICON} />{general.phone}</a>}{general.email && <a href={`mailto:${general.email}`}><Mail size={ICON} />{general.email}</a>}<Link to="/contact">{general.footerContactLinkText}</Link></div>
    </div>
    <div className="container footer-bottom"><span>{general.copyright}</span>{legalLinks.length > 0 && <nav className="legal-links" aria-label="Legal">{legalLinks.map((page) => <Link key={page.slug} to={`/${page.slug}`}>{page.title}</Link>)}</nav>}<span className="credit">Developed by<a href="https://www.instagram.com/kicktech_/" target="_blank" rel="noreferrer" aria-label="KickTech on Instagram" className="credit-icon"><Instagram size={ICON} /></a><a href="https://kicksparktech.vercel.app/" target="_blank" rel="noreferrer">KickTech</a></span></div>
  </footer>;
}

function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  const { general } = useSite();
  useEffect(() => { document.title = `${title.replace(/\n/g, ' ')} · ${general.brandName}`; }, [title, general.brandName]);
  return <section className="page-intro"><div className="container">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{lead && <p>{lead}</p>}</div></section>;
}

function SectionHeading({ eyebrow, title, lead, link, linkText }: { eyebrow: string; title: string; lead?: string; link?: string; linkText?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{lead && <p>{lead}</p>}</div>{link && <Link to={link} className="text-link">{linkText || 'See all'}</Link>}</div>;
}

function ImageFrame({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // A new path (e.g. site settings arriving after the fallback copy) gets a fresh attempt.
  useEffect(() => { setFailed(false); }, [src]);
  return <div className={`image-frame ${loaded ? 'is-loaded' : ''} ${className}`}><img src={!failed && src ? mediaUrl(src) : fallbackImage} alt={alt} onLoad={() => setLoaded(true)} onError={() => { setFailed(true); setLoaded(true); }} loading="lazy" /></div>;
}

function EntryCard({ item, type = 'program', featured = false }: { item: Entry; type?: string; featured?: boolean }) {
  return <article className={`entry-card ${featured ? 'featured' : ''}`}>
    <ImageFrame src={item.image} alt={item.title} className="entry-image" />
    <div className="entry-body">
      <div className="entry-meta"><span>{item.category || (type === 'event' ? 'Community event' : 'Our work')}</span>{type === 'event' && item.date && <span className="tabular">{item.date}</span>}</div>
      <h3>{item.title}</h3><p>{item.summary || item.description}</p>
      {item.location && <small className="location-line"><MapPin size={ICON} />{item.location}</small>}
    </div>
    {item.slug && <Link className="card-cover" to={`/${type === 'event' ? 'events' : 'programs'}/${item.slug}`} aria-label={`Read about ${item.title}`}></Link>}
  </article>;
}

function SkeletonCards({ count = 3 }: { count?: number }) {
  return <>{Array.from({ length: count }, (_, i) => <div key={i} className="skeleton skeleton-card" aria-hidden="true" />)}<span className="sr-only" role="status">Loading…</span></>;
}

function Home() {
  const { home, images } = useSite();
  const programs = useEntries('programs');
  const events = useEntries('events');
  const impact = useEntries('impact');
  const gallery = useEntries('gallery');
  const spotlight = programs.find((p) => p.featured) || programs[0];
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy">
        <span className="eyebrow">{home.eyebrow}</span>
        <h1>{home.title}</h1>
        <p>{home.lead}</p>
        <div className="hero-actions">
          <Link to="/donate" className="button button-primary">{home.primaryCta}</Link>
          <Link to="/programs" className="text-link">{home.secondaryCta}</Link>
        </div>
      </div>
      <div className="hero-visual">
        <ImageFrame src={images.hero} alt={images.heroAlt} className="hero-photo" />
        {spotlight?.slug && <Link to={`/programs/${spotlight.slug}`} className="hero-feature">
          <span><small>{home.spotlightLabel}</small><b>{spotlight.title}</b></span>
        </Link>}
      </div>
    </div></section>

    <section className="stats-band"><div className="container stats-grid">
      <div><b>{home.statOneValue}</b><span>{home.statOneLabel}</span></div>
      <div><b>{home.statTwoValue}</b><span>{home.statTwoLabel}</span></div>
      <div><b>{home.statThreeValue}</b><span>{home.statThreeLabel}</span></div>
    </div></section>

    {programs.length > 0 && <section className="section section-soft"><div className="container"><SectionHeading eyebrow={home.programmesEyebrow} title={home.missionTitle} lead={home.missionText} link="/programs" linkText={home.programmesLinkText}/><div className="cards-grid">{programs.slice(0, 3).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} featured={i === 0} />)}</div></div></section>}

    <section className="section"><div className="container two-col"><ImageFrame src={images.about} alt={images.aboutAlt} className="about-photo"/><div className="about-copy"><span className="eyebrow">{home.aboutEyebrow}</span><h2>{home.aboutTitle}</h2><p>{home.aboutText}</p><Link to="/about" className="text-link">{home.aboutLinkText}</Link></div></div></section>

    {events.length > 0 && <section className="section section-soft"><div className="container"><SectionHeading eyebrow={home.eventsEyebrow} title={home.eventsTitle} link="/events" linkText={home.eventsLinkText}/><div className="events-grid">{events.slice(0, 2).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type="event" />)}</div></div></section>}

    {impact.length > 0 && <section className="impact-strip on-dark"><div className="container impact-inner"><div><span className="eyebrow">{home.impactEyebrow}</span><h2>{home.impactTitle}</h2></div><div className="impact-list">{impact.slice(0, 2).map((item) => <div key={item._id || item.title}><b>{item.title}</b><p>{item.summary}</p></div>)}</div><Link to="/impact" className="text-link">{home.impactLinkText}</Link></div></section>}

    {gallery.length > 0 && <section className="section"><div className="container"><SectionHeading eyebrow={home.galleryEyebrow} title={home.galleryTitle} link="/gallery" linkText={home.galleryLinkText}/><div className="gallery-grid">{gallery.slice(0, 3).map((item, i) => <ImageFrame key={item._id || i} src={item.image} alt={item.title} className="gallery-tile" />)}</div></div></section>}

    <CallToAction />
  </>;
}

function CallToAction() {
  const { home } = useSite();
  return <section className="cta-section on-dark"><div className="container cta-content"><h2>{home.ctaTitle}</h2><p>{home.ctaText}</p><div className="hero-actions"><Link to="/donate" className="button button-primary">{home.ctaPrimary}</Link><Link to="/volunteer" className="text-link">{home.ctaSecondary}</Link></div></div></section>;
}

function About() {
  const { about, images } = useSite();
  return <><PageIntro eyebrow={about.eyebrow} title={about.title} lead={about.intro} />
    <section className="section"><div className="container two-col"><ImageFrame src={images.about} alt={images.aboutAlt} className="story-image"/><div><span className="eyebrow">{about.storyEyebrow}</span><h2>{about.storyTitle}</h2><p className="body-large">{about.storyText}</p><blockquote className="quote-card"><p>{about.vision}</p><small>{about.visionLabel}</small></blockquote></div></div></section>
    <section className="section section-soft"><div className="container vision-grid"><div><span className="eyebrow">{about.missionEyebrow}</span><h2>{about.missionTitle}</h2></div><p>{about.mission}</p></div></section>
    <CallToAction /></>;
}

function Mission() {
  const { mission } = useSite();
  const areas = Array.isArray(mission.areas) ? mission.areas : [];
  const icons = [GraduationCap, Heart, Users, HandHeart];
  return <><PageIntro eyebrow={mission.eyebrow} title={mission.title} lead={mission.intro} /><section className="section"><div className="container focus-grid">{areas.map((area, i) => { const Icon = icons[i % icons.length]; return <article className="focus-card" key={`${i}-${area.title}`}><span className="icon-tile"><Icon size={ICON_TILE} /></span><h3>{area.title}</h3><p>{area.text}</p></article>; })}</div></section><CallToAction /></>;
}

function ListingPage({ kind }: { kind: 'programs' | 'events' | 'impact' | 'gallery' }) {
  const site = useSite();
  const page = kind === 'gallery' ? site.gallery : site.work[kind];
  const { items, loading } = useEntryList(kind);
  const pending = loading && items.length === 0;
  const empty = !loading && items.length === 0;
  const intro = <PageIntro eyebrow={page.eyebrow} title={page.title} lead={page.lead} />;
  if (kind === 'gallery') return <>{intro}<section className="section"><div className="container gallery-page-grid">{pending && <SkeletonCards />}{items.map((item, i) => <figure key={item._id || i}><ImageFrame src={item.image} alt={item.title} /><figcaption><b>{item.title}</b>{item.summary && <span>{item.summary}</span>}</figcaption></figure>)}{empty && <EmptyState text={page.emptyText} />}</div></section></>;
  if (kind === 'impact') return <>{intro}<section className="section"><div className="container impact-cards">{pending && <SkeletonCards count={2} />}{items.map((item, i) => <article className="impact-card" key={item._id || i}><span className="eyebrow">{item.category || page.eyebrow}</span><h3>{item.title}</h3><p>{item.summary || item.description}</p>{item.image && <ImageFrame src={item.image} alt={item.title} />}</article>)}{empty && <EmptyState text={page.emptyText} />}</div></section></>;
  return <>{intro}<section className="section"><div className="container cards-grid">{pending && <SkeletonCards />}{items.map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type={kind === 'events' ? 'event' : 'program'} />)}{empty && <EmptyState text={page.emptyText} />}</div></section></>;
}

function EntryDetail({ kind }: { kind: 'programs' | 'events' }) {
  const { slug } = useParams();
  const { navigation: nav, work } = useSite();
  const { items: entries, loading } = useEntryList(kind);
  const item = entries.find((entry) => entry.slug === slug);
  const backLink = <Link className="text-link back-link" to={`/${kind}`}>All {nav[kind].toLowerCase()}</Link>;
  if (!item && loading) return <><section className="page-intro" aria-busy="true"><div className="container"><div className="skeleton skeleton-line" /><div className="skeleton skeleton-title" /><span className="sr-only" role="status">Loading…</span></div></section><section className="section"><div className="container detail-layout"><div className="skeleton skeleton-card" /><div><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line short" /></div></div></section></>;
  if (!item) return <><PageIntro eyebrow={work[kind].eyebrow} title="We couldn’t find that page." lead="This item may have been updated or is no longer published." /><section className="section"><div className="container">{backLink}</div></section></>;
  return <><PageIntro eyebrow={item.category || (kind === 'events' ? 'Community event' : 'Our work')} title={item.title} lead={item.summary || ''} /><section className="section"><div className="container detail-layout"><ImageFrame src={item.image} alt={item.title} className="detail-image" /><div className="detail-copy">{kind === 'events' && (item.date || item.location) && <p className="entry-meta tabular">{[item.date, item.location].filter(Boolean).join(' · ')}</p>}{item.description && <p className="body-large">{item.description}</p>}{backLink}</div></div></section><CallToAction /></>;
}

type LegalDocument = { slug: string; title: string; content: string; updatedAt?: string };

/** /privacy, /terms … — written in Admin → Website → Legal pages. */
function LegalPage() {
  const { slug = '' } = useParams();
  const { navigation: nav } = useSite();
  const [page, setPage] = useState<LegalDocument | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');

  useEffect(() => {
    let active = true;
    setState('loading');
    apiGet<LegalDocument>(`/api/legal-pages/${encodeURIComponent(slug)}`)
      .then((result) => { if (active) { setPage(result); setState('ready'); } })
      .catch(() => { if (active) setState('missing'); });
    return () => { active = false; };
  }, [slug]);

  if (state === 'loading') return <section className="page-intro" aria-busy="true"><div className="container"><div className="skeleton skeleton-line" /><div className="skeleton skeleton-title" /><span className="sr-only" role="status">Loading…</span></div></section>;
  if (state === 'missing' || !page) return <><PageIntro eyebrow="404" title="We couldn’t find that page." lead="It may have moved or is no longer published." /><section className="section"><div className="container"><Link className="text-link back-link" to="/">{nav.home}</Link></div></section></>;

  const updated = page.updatedAt ? new Date(page.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const paragraphs = page.content.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean);
  return <><PageIntro eyebrow={updated ? `Last updated ${updated}` : ''} title={page.title} lead="" />
    <section className="section"><div className="container"><div className="legal-copy">{paragraphs.map((text, i) => <p key={i}>{text}</p>)}</div></div></section></>;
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
    run(async () => { const r = await apiPost<{ reference: string }>('/api/enquiries', { ...form, type }); const name = form.name; setForm(empty); return fillTemplate(contact.successMessage, { name, reference: r.reference }); });
  };
  return <form className="form-card" onSubmit={submit}><div className="form-heading"><h2>{contact.formTitle}</h2><p>{contact.formIntro}</p></div>
    <div className="form-two"><label>Your name<input required value={form.name} onChange={change('name')} placeholder="Full name" autoComplete="name" /></label><label>Email address<input required type="email" value={form.email} onChange={change('email')} placeholder="you@example.com" autoComplete="email" /></label></div>
    <label>Phone number <span className="optional">Optional</span><input type="tel" className="tabular" value={form.phone} onChange={change('phone')} placeholder="98XXXXXXXX" autoComplete="tel" /></label>
    <label>Your message<textarea required rows={5} value={form.message} onChange={change('message')} placeholder="Tell us a little about your message…" /></label>
    <FormStatus status={status} />
    <SubmitButton busy={busy} label="Send message" busyLabel="Sending…" /><small className="privacy-note">{contact.formNote}</small>
  </form>;
}

function Contact() {
  const { general, contact } = useSite();
  return <><PageIntro eyebrow={contact.eyebrow} title={contact.title} lead={contact.intro} /><section className="section"><div className="container contact-layout"><div className="contact-details">
    {contact.detailsText && <p>{contact.detailsText}</p>}
    {(general.officeAddress || general.address) && <InfoRow icon={<MapPin size={ICON_TILE} />} title={contact.findUsLabel}><span>{general.officeAddress || general.address}</span></InfoRow>}
    {general.email && <InfoRow icon={<Mail size={ICON_TILE} />} title={contact.emailLabel}><a href={`mailto:${general.email}`}>{general.email}</a></InfoRow>}
    {general.phone && <InfoRow icon={<Phone size={ICON_TILE} />} title={contact.phoneLabel}><a className="tabular" href={`tel:${general.phone}`}>{general.phone}</a></InfoRow>}
  </div><ContactForm /></div></section></>;
}

const formatNpr = (n: string | number) => `Rs. ${Number(n).toLocaleString('en-IN')}`;

function Donate() {
  const { donate } = useSite();
  const amounts = donate.amounts.map((n) => String(n).replace(/[^\d]/g, '')).filter((n) => Number(n) > 0);
  const purposes = donate.purposes.filter(Boolean);
  const [amount, setAmount] = useState(amounts[1] ?? amounts[0] ?? '1000');
  const empty = { name: '', email: '', phone: '', purpose: purposes[0] ?? 'General support', message: '' };
  const [form, setForm] = useState(empty);
  // The options can change once the live settings load; keep the choice valid.
  useEffect(() => { setForm((old) => purposes.includes(old.purpose) ? old : { ...old, purpose: purposes[0] ?? 'General support' }); }, [purposes.join('\n')]);
  const { status, busy, run } = useSubmission();
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = (e: FormEvent) => { e.preventDefault(); run(async () => { const data = await apiPost<{ reference: string; message: string }>('/api/donations', { ...form, amount: Number(amount) }); const name = form.name; setForm(empty); return fillTemplate(donate.successMessage, { name, reference: data.reference }); }); };
  return <><PageIntro eyebrow={donate.eyebrow} title={donate.title} lead={donate.lead} /><section className="section"><div className="container donate-layout"><div className="contact-details">
    <h2>{donate.heading}</h2>
    <p>{donate.text}</p>
    {donate.noticeTitle && <InfoRow icon={<ShieldCheck size={ICON_TILE} />} title={donate.noticeTitle}><span>{donate.noticeText}</span></InfoRow>}
  </div>
    <form className="form-card" onSubmit={submit}><div className="form-heading"><h2>{donate.formTitle}</h2><p>{donate.formIntro}</p></div>
      <fieldset className="form-group"><legend className="field-label">Choose an amount</legend><div className="amount-options">{amounts.map((n) => <button type="button" aria-pressed={amount === n} className={amount === n ? 'selected' : ''} onClick={() => setAmount(n)} key={n}>{formatNpr(n)}</button>)}</div>
        <label>Or enter another amount<input type="number" inputMode="numeric" className="tabular" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label></fieldset>
      <fieldset className="form-group"><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} autoComplete="name" /></label><label>Email address<input type="email" value={form.email} onChange={update('email')} autoComplete="email" /></label></div><label>Phone number<input type="tel" className="tabular" value={form.phone} onChange={update('phone')} placeholder="98XXXXXXXX" autoComplete="tel" /></label></fieldset>
      <label>Contribution purpose<select value={form.purpose} onChange={update('purpose')}>{purposes.map((p) => <option key={p}>{p}</option>)}</select></label>
      <label>Message <span className="optional">Optional</span><textarea rows={3} value={form.message} onChange={update('message')} /></label>
      <FormStatus status={status} />
      <SubmitButton busy={busy} label={amount && Number(amount) > 0 ? `Pledge ${formatNpr(amount)}` : 'Submit pledge'} busyLabel="Submitting…" />
    </form>
  </div></section></>;
}

const VOLUNTEER_ICONS = [Users, Sparkles, Heart, HandHeart];

function Volunteer() {
  const { volunteer } = useSite();
  const interests = volunteer.interests.filter(Boolean);
  const empty = { name: '', email: '', phone: '', interest: interests[0] ?? '', availability: '', message: '' };
  const [form, setForm] = useState(empty);
  // The options can change once the live settings load; keep the choice valid.
  useEffect(() => { setForm((old) => interests.includes(old.interest) ? old : { ...old, interest: interests[0] ?? '' }); }, [interests.join('\n')]);
  const { status, busy, run } = useSubmission();
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = (e: FormEvent) => { e.preventDefault(); run(async () => { const data = await apiPost<{ reference: string }>('/api/volunteers', form); const name = form.name; setForm(empty); return fillTemplate(volunteer.successMessage, { name, reference: data.reference }); }); };
  return <><PageIntro eyebrow={volunteer.eyebrow} title={volunteer.title} lead={volunteer.lead}/><section className="section"><div className="container contact-layout"><div className="contact-details">
    <h2>{volunteer.heading}</h2>
    <p>{volunteer.text}</p>
    {volunteer.highlights.map((item, i) => { const Icon = VOLUNTEER_ICONS[i % VOLUNTEER_ICONS.length]; return <InfoRow key={`${i}-${item.title}`} icon={<Icon size={ICON_TILE} />} title={item.title}><span>{item.text}</span></InfoRow>; })}
  </div><form className="form-card" onSubmit={submit}><div className="form-heading"><h2>{volunteer.formTitle}</h2><p>{volunteer.formIntro}</p></div>
    <fieldset className="form-group"><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} autoComplete="name" /></label><label>Email address<input required type="email" value={form.email} onChange={update('email')} autoComplete="email" /></label></div><label>Phone number<input type="tel" className="tabular" value={form.phone} onChange={update('phone')} autoComplete="tel" /></label></fieldset>
    <fieldset className="form-group"><label>Area of interest<select value={form.interest} onChange={update('interest')}>{interests.map((option) => <option key={option}>{option}</option>)}</select></label><label>Availability<input value={form.availability} onChange={update('availability')} placeholder={volunteer.availabilityPlaceholder} /></label></fieldset>
    <label>Tell us about yourself<textarea rows={4} value={form.message} onChange={update('message')} /></label>
    <FormStatus status={status} />
    <SubmitButton busy={busy} label={volunteer.submitLabel} busyLabel="Submitting…" />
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
    <Route path="/programs" element={<ListingPage key="programs" kind="programs" />} />
    <Route path="/programs/:slug" element={<EntryDetail kind="programs" />} />
    <Route path="/events" element={<ListingPage key="events" kind="events" />} />
    <Route path="/events/:slug" element={<EntryDetail kind="events" />} />
    <Route path="/gallery" element={<ListingPage key="gallery" kind="gallery" />} />
    <Route path="/impact" element={<ListingPage key="impact" kind="impact" />} />
    <Route path="/donate" element={<Donate />} />
    <Route path="/volunteer" element={<Volunteer />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/:slug" element={<LegalPage />} />
    <Route path="*" element={<Home />} />
  </Routes></AppShell></SiteProvider></BrowserRouter>;
}
