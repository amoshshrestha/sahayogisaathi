import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, ChevronDown,
  GraduationCap, HandHeart, Heart, HeartHandshake, Images, Mail, MapPin, Menu,
  MessageCircle, Phone, ShieldCheck, Sparkles, Users, X,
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
  const missionActive = ['/about', '/mission', '/impact'].includes(pathname) || pathname.startsWith('/programs') || pathname.startsWith('/events');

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
            Mission <ChevronDown size={14} className={missionOpen ? 'chevron-open' : ''} />
          </button>
          <div className="nav-dropdown-menu">
            <NavLink to="/about" end>Our Vision</NavLink>
            <NavLink to="/mission">Our Mission</NavLink>
            <NavLink to="/programs">Programs &amp; Projects</NavLink>
            <NavLink to="/events">Events &amp; Activities</NavLink>
            <NavLink to="/impact">Our Impact</NavLink>
          </div>
        </div>
        <NavLink to="/gallery">Camera Roll</NavLink>
        <NavLink to="/donate">Donate</NavLink>
        <NavLink to="/contact" className="nav-contact">Connect</NavLink>
        <Link to="/volunteer" className="nav-join">Volunteer <ArrowUpRight size={14} /></Link>
      </nav>
      <div className="header-actions">
        <button className="menu-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  </header>;
}

function Footer() {
  const { general } = useSite();
  return <footer className="site-footer">
    <div className="container footer-top">
      <div className="footer-brand"><Brand /><p>{general.footerText}</p>{(general.facebookUrl || general.instagramUrl || general.tiktokUrl || general.linkedinUrl) && <div className="social-row">{general.facebookUrl && <a href={general.facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook">f</a>}{general.instagramUrl && <a href={general.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">ig</a>}{general.tiktokUrl && <a href={general.tiktokUrl} target="_blank" rel="noreferrer" aria-label="TikTok">tt</a>}{general.linkedinUrl && <a href={general.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn">in</a>}</div>}</div>
      <div><h4>Explore</h4><Link to="/about">About us</Link><Link to="/mission">Our mission</Link><Link to="/programs">Programs</Link><Link to="/events">Events</Link></div>
      <div><h4>Get involved</h4><Link to="/volunteer">Volunteer</Link><Link to="/donate">Donate</Link><Link to="/gallery">Camera Roll</Link><Link to="/impact">Impact Statements</Link></div>
      <div><h4>Say hello</h4><p><MapPin size={16} /> {general.address}</p>{general.phone && <a href={`tel:${general.phone}`}><Phone size={16} />{general.phone}</a>}{general.email && <a href={`mailto:${general.email}`}><Mail size={16} />{general.email}</a>}<Link to="/contact">Contact our team <ArrowUpRight size={14} /></Link></div>
    </div>
    <div className="container footer-bottom"><span>{general.copyright}</span><span>Made with care in Nepal <Heart size={13} fill="currentColor" /></span></div>
  </footer>;
}

function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  const { general } = useSite();
  useEffect(() => { document.title = `${title.replace(/\n/g, ' ')} · ${general.brandName}`; }, [title, general.brandName]);
  return <section className="page-intro"><div className="container"><span className="eyebrow"><i />{eyebrow}</span><h1>{title}</h1><p>{lead}</p></div></section>;
}

function SectionHeading({ eyebrow, title, lead, link, linkText }: { eyebrow: string; title: string; lead?: string; link?: string; linkText?: string }) {
  return <div className="section-heading"><div><span className="eyebrow"><i />{eyebrow}</span><h2>{title}</h2>{lead && <p>{lead}</p>}</div>{link && <Link to={link} className="text-link">{linkText || 'Explore more'} <ArrowUpRight size={16} /></Link>}</div>;
}

const defaultPrograms: Entry[] = [
  { title: 'Handwashing station at Bhaktapur School', slug: 'handwashing-station-bhaktapur-school', category: 'Health & hygiene', summary: 'Supporting healthier school environments by improving access to handwashing facilities.', image: '/images/community.svg' },
  { title: 'Reusable sanitary pad distribution', slug: 'reusable-sanitary-pad-distribution', category: 'Health & dignity', summary: 'Promoting menstrual health, dignity and access to reusable menstrual products.', image: '/images/education.svg' },
];

function ImageFrame({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return <div className={`image-frame ${className}`}><img src={!failed && src ? src : fallbackImage} alt={alt} onError={() => setFailed(true)} loading="lazy" /></div>;
}

function EntryCard({ item, type = 'program' }: { item: Entry; type?: string }) {
  return <article className="entry-card">
    <ImageFrame src={item.image} alt={item.title} className="entry-image" />
    <div className="entry-body"><div className="entry-meta"><span>{item.category || (type === 'event' ? 'Community event' : 'Our work')}</span>{type === 'event' && item.date && <span>{item.date}</span>}</div><h3>{item.title}</h3><p>{item.summary || item.description}</p>{item.location && <small className="location-line"><MapPin size={13} />{item.location}</small>}</div>
    {item.slug && <Link className="card-cover" to={`/${type === 'event' ? 'events' : 'programs'}/${item.slug}`} aria-label={`Read about ${item.title}`}><span className="card-arrow"><ArrowUpRight size={20} /></span></Link>}
  </article>;
}

function Home() {
  const { home, images } = useSite();
  const programs = useEntries('programs', defaultPrograms);
  const events = useEntries('events');
  const impact = useEntries('impact');
  const gallery = useEntries('gallery');
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy"><span className="eyebrow eyebrow-light"><i />{home.eyebrow}</span><h1>{home.title}</h1><p>{home.lead}</p><div className="hero-buttons"><Link to="/donate" className="button button-lime">{home.primaryCta} <ArrowUpRight size={17} /></Link><Link to="/mission" className="button button-outline-light">{home.secondaryCta} <ArrowDownRight size={16} /></Link></div><div className="hero-note"><span className="note-icon"><HeartHandshake size={18} /></span><span>Community-led action<br /><b>Since January 2021</b></span></div></div>
      <div className="hero-visual"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><ImageFrame src={images.hero} alt="Community members coming together" className="hero-photo" /><div className="hero-sticker"><span>People first</span><Heart size={19} fill="currentColor" /></div><div className="hero-caption"><Sparkles size={16} /><span>Hope grows when<br />we grow together.</span></div></div>
    </div><div className="hero-bottom container"><span>Education</span><span>Wellbeing</span><span>Youth empowerment</span><span>Community support</span></div></section>

    <section className="stats-band"><div className="container stats-grid"><div><b>{home.statOneValue}</b><span>{home.statOneLabel}</span></div><div><b>{home.statTwoValue}</b><span>{home.statTwoLabel}</span></div><div><b>{home.statThreeValue}</b><span>{home.statThreeLabel}</span></div><div className="stats-message"><span className="eyebrow"><i />Our belief</span><p>When people come together, possibilities grow.</p></div></div></section>

    <section className="section about-preview"><div className="container two-col"><div className="about-visual"><ImageFrame src={images.about} alt="Sahayogi Sathi community activities" className="about-photo"/><div className="round-stamp"><span>Care<br />in action</span><Heart size={20} /></div></div><div className="about-copy"><span className="eyebrow"><i />Who we are</span><h2>{home.aboutTitle}</h2><p>{home.aboutText}</p><Link to="/about" className="text-link">Discover our story <ArrowUpRight size={16} /></Link><div className="value-row"><span><ShieldCheck size={17} /> Accountability</span><span><Users size={17} /> Community first</span></div></div></div></section>

    <section className="section section-soft"><div className="container"><SectionHeading eyebrow="Our work" title={home.missionTitle} lead={home.missionText} link="/mission" linkText="Explore our mission"/><div className="cards-grid">{programs.slice(0, 3).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} />)}</div></div></section>

    {events.length > 0 && <section className="section"><div className="container"><SectionHeading eyebrow="Moments that matter" title="Coming together, making memories." link="/events" linkText="View all events"/><div className="events-grid">{events.slice(0, 2).map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type="event" />)}</div></div></section>}

    {impact.length > 0 && <section className="impact-strip"><div className="container impact-inner"><div><span className="eyebrow eyebrow-light"><i />Our impact</span><h2>{home.impactTitle}</h2></div><div className="impact-list">{impact.slice(0, 2).map((item) => <div key={item._id || item.title}><b>{item.title}</b><p>{item.summary}</p></div>)}</div><Link to="/impact" className="button button-outline-light">See our impact <ArrowUpRight size={16} /></Link></div></section>}

    <section className="section gallery-preview"><div className="container"><SectionHeading eyebrow="Camera roll" title="A little glimpse of our journey." link="/gallery" linkText="Visit the gallery"/><div className="gallery-grid">{(gallery.length ? gallery : [{ title: 'Community moments', image: '/images/community.svg' }, { title: 'Learning together', image: '/images/education.svg' }, { title: 'Youth in action', image: '/images/youth.svg' }]).slice(0, 3).map((item, i) => <ImageFrame key={item._id || i} src={item.image} alt={item.title} className={`gallery-tile tile-${i + 1}`} />)}</div></div></section>

    <CallToAction />
  </>;
}

function CallToAction() {
  const { home } = useSite();
  return <section className="cta-section"><div className="container cta-content"><span className="eyebrow eyebrow-light"><i />Be a part of the change</span><h2>{home.ctaTitle}</h2><p>{home.ctaText}</p><div className="hero-buttons"><Link to="/volunteer" className="button button-lime">Join as a volunteer <ArrowUpRight size={17} /></Link><Link to="/donate" className="button button-outline-light">Make a contribution <Heart size={16} /></Link></div></div><div className="cta-decoration"><HeartHandshake size={140} strokeWidth={0.7} /></div></section>;
}

function About() {
  const { about, images } = useSite();
  return <><PageIntro eyebrow="Our story" title={about.title} lead={about.intro} /><section className="section"><div className="container two-col"><ImageFrame src={images.about} alt="Sahayogi Sathi community work" className="story-image"/><div><span className="eyebrow"><i />How it began</span><h2>{about.storyTitle}</h2><p className="body-large">{about.storyText}</p><div className="quote-card"><span>“</span><p>{about.vision}</p><small>Our vision</small></div></div></div></section><section className="section section-soft"><div className="container vision-grid"><div><span className="eyebrow"><i />Our mission</span><h2>Opportunity should never depend on circumstance.</h2></div><p>{about.mission}</p></div></section><CallToAction /></>;
}

function Mission() {
  const { mission } = useSite();
  const areas = Array.isArray(mission.areas) ? mission.areas : [];
  const icons = [GraduationCap, Heart, Users, HandHeart];
  return <><PageIntro eyebrow="Our mission" title={mission.title} lead={mission.intro} /><section className="section"><div className="container focus-grid">{areas.map((area: any, i: number) => { const Icon = icons[i % icons.length]; return <article className="focus-card" key={area.title}><span className="focus-icon"><Icon size={23} /></span><span className="focus-number">0{i + 1}</span><h3>{area.title}</h3><p>{area.text}</p></article>; })}</div></section><CallToAction /></>;
}

function ListingPage({ kind, title, eyebrow, lead }: { kind: 'programs' | 'events' | 'impact' | 'gallery'; title: string; eyebrow: string; lead: string }) {
  const items = useEntries(kind, kind === 'programs' ? defaultPrograms : []);
  if (kind === 'gallery') return <><PageIntro eyebrow={eyebrow} title={title} lead={lead} /><section className="section"><div className="container gallery-page-grid">{items.map((item, i) => <figure key={item._id || i}><ImageFrame src={item.image} alt={item.title} /><figcaption><b>{item.title}</b>{item.summary && <span>{item.summary}</span>}</figcaption></figure>)}{items.length === 0 && <EmptyState text="Our community moments will appear here soon." />}</div></section></>;
  if (kind === 'impact') return <><PageIntro eyebrow={eyebrow} title={title} lead={lead} /><section className="section"><div className="container impact-cards">{items.map((item, i) => <article className="impact-card" key={item._id || i}><span className="eyebrow"><i />{item.category || 'Our impact'}</span><h3>{item.title}</h3><p>{item.summary || item.description}</p>{item.image && <ImageFrame src={item.image} alt={item.title} />}</article>)}{items.length === 0 && <EmptyState text="We are gathering stories and updates from our work. Check back soon." />}</div></section></>;
  return <><PageIntro eyebrow={eyebrow} title={title} lead={lead} /><section className="section"><div className="container cards-grid">{items.map((item, i) => <EntryCard key={item._id || item.slug || i} item={item} type={kind === 'events' ? 'event' : 'program'} />)}{items.length === 0 && <EmptyState text="New updates will be shared here soon." />}</div></section></>;
}

function EntryDetail({ kind }: { kind: 'programs' | 'events' }) {
  const { slug } = useParams();
  const defaults = kind === 'programs' ? defaultPrograms : [];
  const { items: entries, loading } = useEntryList(kind, defaults);
  const item = entries.find((entry) => entry.slug === slug);
  if (!item && loading) return <><PageIntro eyebrow={kind === 'events' ? 'Community events' : 'Our programmes'} title="Loading…" lead="One moment while we fetch the details." /><section className="section"><div className="container"><div className="skeleton" /></div></section></>;
  if (!item) return <><PageIntro eyebrow={kind === 'events' ? 'Community events' : 'Our programmes'} title="We couldn’t find that page." lead="This item may have been updated or is no longer published." /><section className="section"><div className="container"><EmptyState text="Please return to the listing to explore the latest updates." /><Link className="button button-dark" to={`/${kind}`}>Back to {kind === 'events' ? 'events' : 'programs'} <ArrowRight size={16} /></Link></div></section></>;
  return <><PageIntro eyebrow={item.category || (kind === 'events' ? 'Community event' : 'Our work')} title={item.title} lead={item.summary || ''} /><section className="section"><div className="container detail-layout"><ImageFrame src={item.image} alt={item.title} className="detail-image" /><div className="detail-copy">{kind === 'events' && item.date && <p className="entry-meta">{item.date}{item.location ? ` · ${item.location}` : ''}</p>}{item.description && <p className="body-large">{item.description}</p>}{kind === 'events' && item.location && <p className="location-line"><MapPin size={15} />{item.location}</p>}<Link className="text-link" to={`/${kind}`}> <ArrowRight size={16} /> Back to {kind === 'events' ? 'all events' : 'all programmes'}</Link></div></div></section><CallToAction /></>;
}

function EmptyState({ text }: { text: string }) { return <div className="empty-state"><Sparkles size={25} /><p>{text}</p></div>; }

function ContactForm({ type = 'General enquiry' }: { type?: string }) {
  const { general, contact } = useSite();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const change = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSending(true); setError(''); setResult('');
    try { const response = await apiPost<{ reference: string }>('/api/enquiries', { ...form, type }); setResult(`Thanks, ${form.name}. Your message was received. Reference: ${response.reference}.`); setForm({ name: '', email: '', phone: '', message: '' }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setSending(false); }
  };
  return <form className="form-card" onSubmit={submit}><div className="form-heading"><span className="eyebrow"><i />Send a message</span><h2>We’d love to hear from you.</h2><p>{general.email ? `You can also reach us at ${general.email}.` : 'Fill in the form and our team will get back to you.'}</p></div>
    <div className="form-two"><label>Your name<input required value={form.name} onChange={change('name')} placeholder="Full name" /></label><label>Email address<input required type="email" value={form.email} onChange={change('email')} placeholder="you@example.com" /></label></div>
    <label>Phone number <span className="optional">Optional</span><input value={form.phone} onChange={change('phone')} placeholder="98XXXXXXXX" /></label>
    <label>Your message<textarea required rows={5} value={form.message} onChange={change('message')} placeholder="Tell us a little about your message…" /></label>
    {error && <p className="form-error">{error}</p>}{result && <p className="form-success"><CheckCircle2 size={17} />{result}</p>}
    <button className="button button-dark" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <ArrowUpRight size={17} /></button><small className="privacy-note">{contact.formNote}</small>
  </form>;
}

function Contact() {
  const { general, contact } = useSite();
  return <><PageIntro eyebrow="Connect with us" title={contact.title} lead={contact.intro} /><section className="section"><div className="container contact-layout"><div className="contact-details"><span className="eyebrow"><i />Get in touch</span><h2>Let’s start a conversation.</h2><p>We welcome questions, ideas, partnerships and conversations about how to support our community.</p><div className="contact-detail"><MapPin /><div><b>Find us</b><span>{general.officeAddress || general.address}</span></div></div>{general.email && <div className="contact-detail"><Mail /><div><b>Email</b><a href={`mailto:${general.email}`}>{general.email}</a></div></div>}{general.phone && <div className="contact-detail"><Phone /><div><b>Call</b><a href={`tel:${general.phone}`}>{general.phone}</a></div></div>}</div><ContactForm /></div></section></>;
}

function Donate() {
  const [amount, setAmount] = useState('1000');
  const [form, setForm] = useState({ name: '', email: '', phone: '', purpose: 'General support', message: '' });
  const [result, setResult] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setError(''); setResult(''); try { const data = await apiPost<{ reference: string; message: string }>('/api/donations', { ...form, amount: Number(amount) }); setResult(`${data.message} Reference: ${data.reference}.`); setForm({ name: '', email: '', phone: '', purpose: 'General support', message: '' }); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to submit pledge.'); } finally { setBusy(false); } };
  return <><PageIntro eyebrow="Make a difference" title="Your support can open doors." lead="Every contribution helps us respond to community needs. Share your pledge and our team will contact you to coordinate the next steps." /><section className="section"><div className="container donate-layout"><div className="donate-aside"><div className="donate-icon"><HeartHandshake size={36} /></div><span className="eyebrow"><i />Giving with purpose</span><h2>Support people, not just projects.</h2><p>Choose an amount to pledge. Our team will contact you to confirm the contribution and the most suitable way to complete it.</p><div className="pledge-note"><ShieldCheck size={20} /><span><b>Transparent follow-up</b><small>This form records a pledge only. It does not process online payments.</small></span></div></div>
    <form className="form-card" onSubmit={submit}><div className="form-heading"><h2>Make a donation pledge</h2><p>All amounts are in Nepalese rupees (NPR).</p></div><span className="field-label" id="amount-label">Choose an amount</span><div className="amount-options" role="group" aria-labelledby="amount-label">{['500', '1000', '2500', '5000'].map((n) => <button type="button" aria-pressed={amount === n} className={amount === n ? 'selected' : ''} onClick={() => setAmount(n)} key={n}>Rs. {Number(n).toLocaleString('en-IN')}</button>)}</div><label>Other amount (NPR)<input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></label><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} /></label><label>Email address<input type="email" value={form.email} onChange={update('email')} /></label></div><label>Phone number<input value={form.phone} onChange={update('phone')} placeholder="98XXXXXXXX" /></label><label>Contribution purpose<select value={form.purpose} onChange={update('purpose')}><option>General support</option><option>Education support</option><option>Health & dignity</option><option>Youth empowerment</option><option>Community relief</option></select></label><label>Message <span className="optional">Optional</span><textarea rows={3} value={form.message} onChange={update('message')} /></label>{error && <p className="form-error">{error}</p>}{result && <p className="form-success"><CheckCircle2 size={17} />{result}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Submitting…' : 'Submit pledge'} <Heart size={16} /></button></form>
  </div></section></>;
}

function Volunteer() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', interest: 'Community activities', availability: '', message: '' });
  const [result, setResult] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setError(''); setResult(''); try { const data = await apiPost<{ reference: string }>('/api/volunteers', form); setResult(`Thank you for stepping forward. Your application reference is ${data.reference}.`); setForm({ name: '', email: '', phone: '', interest: 'Community activities', availability: '', message: '' }); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to submit your application.'); } finally { setBusy(false); } };
  return <><PageIntro eyebrow="Give your time" title="Bring your energy. Share your skills." lead="Volunteers help turn good intentions into meaningful action. Tell us how you would like to get involved."/><section className="section"><div className="container contact-layout"><div className="contact-details"><span className="eyebrow"><i />Volunteer with us</span><h2>There is a place for you here.</h2><p>Whether you have a few hours, a practical skill or a fresh idea, we would love to learn more about how you can contribute.</p><div className="volunteer-benefit"><Users /><span><b>Work with a community</b><small>Meet people who care about creating positive change.</small></span></div><div className="volunteer-benefit"><Sparkles /><span><b>Learn by doing</b><small>Build experience while supporting meaningful work.</small></span></div><div className="volunteer-benefit"><Heart /><span><b>Make your time count</b><small>Contribute in ways that fit your interests and availability.</small></span></div></div><form className="form-card" onSubmit={submit}><div className="form-heading"><h2>Volunteer application</h2><p>Share a few details and we’ll be in touch.</p></div><div className="form-two"><label>Your name<input required value={form.name} onChange={update('name')} /></label><label>Email address<input required type="email" value={form.email} onChange={update('email')} /></label></div><label>Phone number<input value={form.phone} onChange={update('phone')} /></label><label>Area of interest<select value={form.interest} onChange={update('interest')}><option>Community activities</option><option>Education support</option><option>Health & dignity</option><option>Events & outreach</option><option>Communications & design</option><option>Fundraising & partnerships</option></select></label><label>Availability<input value={form.availability} onChange={update('availability')} placeholder="Weekends, evenings, flexible…" /></label><label>Tell us about yourself<textarea rows={4} value={form.message} onChange={update('message')} /></label>{error && <p className="form-error">{error}</p>}{result && <p className="form-success"><CheckCircle2 size={17} />{result}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Submitting…' : 'Send application'} <ArrowUpRight size={17} /></button></form></div></section></>;
}

function AppShell({ children }: { children: ReactNode }) {
  return <><a className="skip-link" href="#main">Skip to content</a><ScrollReset /><Header /><main id="main">{children}</main><Footer /></>;
}

export default function App() {
  return <BrowserRouter><SiteProvider><AppShell><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/about" element={<About />} />
    <Route path="/mission" element={<Mission />} />
    <Route path="/programs" element={<ListingPage kind="programs" eyebrow="What we do" title="Practical support. Shared progress." lead="Explore the areas where we work with communities to create opportunities and respond to everyday needs." />} />
    <Route path="/programs/:slug" element={<EntryDetail kind="programs" />} />
    <Route path="/events" element={<ListingPage kind="events" eyebrow="Gather, learn, connect" title="Events that bring us together." lead="See what is happening across our community and find a way to take part." />} />
    <Route path="/events/:slug" element={<EntryDetail kind="events" />} />
    <Route path="/gallery" element={<ListingPage kind="gallery" eyebrow="Camera roll" title="Stories, moments and people." lead="A glimpse into the people, partnerships and everyday moments behind our work." />} />
    <Route path="/impact" element={<ListingPage kind="impact" eyebrow="The difference we make" title="Progress is built together." lead="Read updates and stories that show what can happen when people, ideas and resources come together." />} />
    <Route path="/donate" element={<Donate />} />
    <Route path="/volunteer" element={<Volunteer />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="*" element={<Home />} />
  </Routes></AppShell></SiteProvider></BrowserRouter>;
}
