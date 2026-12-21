import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Star,
  Plus,
  Minus,
  Quote,
  Sparkles,
  ExternalLink,
  Menu,
  X,
  TrendingUp,
  Send,
} from 'lucide-react';
import {
  buildWhatsappUrl,
  buildPagePath,
  resolveMapEmbedUrl,
  resolveDirectionsUrl,
  resolveImageSrc,
  formatHours,
} from './templateUtils';

const AGENCY_PAGES = [
  { key: 'home', label: 'Home' },
  { key: 'services', label: 'Services' },
  { key: 'work', label: 'Work' },
  { key: 'about', label: 'About' },
  { key: 'contact', label: 'Contact' },
];

const FALLBACK_AGENCY_IMAGES = [
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
];

function handleImgError(e, fallback = FALLBACK_AGENCY_IMAGES[0]) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') {
    img.style.display = 'none';
    return;
  }
  img.dataset.fallbackApplied = 'true';
  img.src = fallback;
}

function BrandSlot({ logoUrl, businessName, accent, logoFailed, onLogoError }) {
  const hasValidLogo = Boolean(logoUrl?.trim()) && !logoFailed;

  if (hasValidLogo) {
    return (
      <img
        src={logoUrl}
        alt={businessName}
        referrerPolicy="no-referrer"
        onError={onLogoError}
        className="h-9 md:h-11 w-auto max-w-[200px] object-contain object-left rounded-none"
      />
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <div
        className="h-9 w-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
        style={{ backgroundColor: accent || '#7C3AED' }}
      >
        {businessName
          ?.split(' ')
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()}
      </div>
      <span className="font-bold text-lg tracking-tight whitespace-nowrap text-white">
        {businessName}
      </span>
    </div>
  );
}

function SubPageBanner({ title, subtitle, pageLabel, basePath, accent, primary, heroImageSrc }) {
  return (
    <section
      className="relative overflow-hidden py-14 text-white md:py-20"
      style={{ backgroundColor: primary }}
    >
      <img
        src={heroImageSrc}
        alt=""
        referrerPolicy="no-referrer"
        onError={handleImgError}
        className="absolute inset-0 h-full w-full object-cover opacity-40 brightness-105"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: accent }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-900/20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          <Link to={buildPagePath(basePath, 'home')} className="hover:text-white">
            Home
          </Link>{' '}
          / <span style={{ color: accent }}>{pageLabel}</span>
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

function FaqAccordion({ items = [], accent }) {
  const [openIdx, setOpenIdx] = useState(0);
  if (!items.length) return null;

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-bold text-slate-900 sm:text-base">
                {item.q || item.question}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  isOpen ? 'text-white' : 'bg-slate-100 text-slate-600'
                }`}
                style={isOpen ? { backgroundColor: accent } : undefined}
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                {item.a || item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function AgencyTemplate({ demo, subPath = '', basePath = '' }) {
  const { business_name = 'Digital Agency', contact = {}, design = {}, content = {} } = demo || {};

  const primary = design.primary_color || '#0F172A';
  const accent = design.accent_color || '#7C3AED';
  const fontHeading = design.font_heading || 'Plus Jakarta Sans';
  const headingStyle = { fontFamily: `'${fontHeading}', 'Inter', sans-serif` };

  const validKeys = AGENCY_PAGES.map((p) => p.key);
  const activePage = validKeys.includes(subPath) ? subPath : 'home';

  const [logoFailed, setLogoFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedServiceCat, setSelectedServiceCat] = useState('All');
  const servicesSliderRef = useRef(null);

  function scrollServices(direction) {
    const el = servicesSliderRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 340, behavior: 'smooth' });
  }

  // Contact page form state
  const [contactForm, setContactForm] = useState({
    name: '',
    brand: '',
    goal: '',
    message: '',
  });
  const [formSent, setFormSent] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [content?.logo_url]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [activePage]);

  const waUrl = buildWhatsappUrl(
    contact.whatsapp,
    business_name,
    `Hi ${business_name}, we would like to discuss a marketing campaign.`
  );

  const heroImageSrc = resolveImageSrc(content.hero_image, FALLBACK_AGENCY_IMAGES[3]);
  const rating = content.rating || '4.9';
  const reviewCount = content.review_count || '40';
  const hours = formatHours(content.hours || contact.hours, 'Mon–Sat: 9:30 AM – 7:00 PM');
  const mapEmbedUrl = resolveMapEmbedUrl(contact);
  const directionsUrl = resolveDirectionsUrl(contact, business_name);

  const services = Array.isArray(content.services) ? content.services : [];
  const rawReviews =
    Array.isArray(content.reviews) && content.reviews.length > 0
      ? content.reviews
      : Array.isArray(content.testimonials)
      ? content.testimonials
      : [];
  const faqs = Array.isArray(content.faqs) ? content.faqs : [];

  const stats =
    Array.isArray(content.stats) && content.stats.length > 0
      ? content.stats.slice(0, 4)
      : [
          { value: '50+', label: 'Brands Scaled' },
          { value: '4.2x', label: 'Avg. Campaign ROAS' },
          { value: `${rating}★`, label: 'Client Rating' },
          { value: '12M+', label: 'Monthly Reach' },
        ];

  const marqueeItems =
    Array.isArray(content.marquee_items) && content.marquee_items.length > 0
      ? content.marquee_items
      : services.length > 0
      ? services.map((s) => s.title || s.name)
      : [
          'Influencer Marketing',
          'Performance Ads',
          'Brand Strategy',
          'Content Production',
          'SEO & Web Growth',
        ];

  const aboutData =
    content.about && typeof content.about === 'object'
      ? content.about
      : {
          title: content.about_title || `About ${business_name}`,
          story: content.about_text || '',
          mission: '',
          image: '',
          highlights: [],
          team: [],
        };

  const aboutImage = resolveImageSrc(aboutData.image, heroImageSrc);
  const aboutHighlights = Array.isArray(aboutData.highlights) ? aboutData.highlights : [];
  const teamMembers = Array.isArray(aboutData.team) ? aboutData.team : [];

  const processSteps =
    Array.isArray(content.process) && content.process.length > 0
      ? content.process.slice(0, 4)
      : [
          { step: '01', title: 'Audit & Strategy', desc: 'Deep dive into your brand, audience, and growth levers.' },
          { step: '02', title: 'Creator & Media Plan', desc: 'Hand-picked creators, ad channels, and creative concepts.' },
          { step: '03', title: 'Launch Campaigns', desc: 'Execution across Reels, YouTube, Meta, and Google Ads.' },
          { step: '04', title: 'Track & Scale', desc: 'Weekly optimization, reporting, and profitable scaling.' },
        ];

  const workRaw =
    Array.isArray(content.gallery) && content.gallery.length > 0
      ? content.gallery
      : Array.isArray(content.work)
      ? content.work
      : [];

  const galleryItems = workRaw
    .map((item, idx) => ({
      src: resolveImageSrc(item, FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length]),
      caption:
        typeof item === 'string'
          ? `Campaign ${idx + 1}`
          : item.caption || item.title || item.alt || `Campaign ${idx + 1}`,
      category: typeof item === 'string' ? 'Campaign' : item.category || 'Growth',
    }))
    .filter((g) => Boolean(g.src));

  const serviceCategories = useMemo(
    () => ['All', ...Array.from(new Set(services.map((s) => s.category || s.tag || 'Service')))],
    [services]
  );

  const filteredServices = useMemo(() => {
    if (selectedServiceCat === 'All') return services;
    return services.filter((s) => (s.category || s.tag || 'Service') === selectedServiceCat);
  }, [services, selectedServiceCat]);

  const heroBadge = content.badge || 'Digital & Influencer Marketing Agency';
  const heroTitle = content.tagline || content.hero_headline || business_name;
  const heroSub =
    content.subtext ||
    content.hero_subheadline ||
    'We pair creator storytelling with performance marketing to turn attention into measurable revenue.';
  const heroCta = content.cta_text || content.hero_cta || 'Start a Campaign';
  const secondaryCta = content.secondary_cta || 'Explore Services';

  function handleContactSubmit(e) {
    e.preventDefault();
    const lines = [
      `Hi ${business_name},`,
      `Name: ${contactForm.name}`,
      contactForm.brand ? `Brand/Company: ${contactForm.brand}` : '',
      contactForm.goal ? `Campaign Goal: ${contactForm.goal}` : '',
      contactForm.message ? `Message: ${contactForm.message}` : '',
    ].filter(Boolean);
    const targetWa = buildWhatsappUrl(contact.whatsapp, business_name, lines.join('\n'));
    setFormSent(true);
    if (targetWa) {
      window.open(targetWa, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-slate-900">
      {/* Persistent Sticky Dark Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to={buildPagePath(basePath, 'home')} className="shrink-0" aria-label={business_name}>
            <BrandSlot
              logoUrl={content?.logo_url}
              businessName={business_name}
              accent={accent}
              logoFailed={logoFailed}
              onLogoError={() => setLogoFailed(true)}
            />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {AGENCY_PAGES.map((p) => {
              const active = activePage === p.key;
              return (
                <Link
                  key={p.key}
                  to={buildPagePath(basePath, p.key)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    active ? 'text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: `${accent}35` } : undefined}
                >
                  {p.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to={buildPagePath(basePath, 'contact')}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white shadow-lg transition hover:opacity-90 sm:inline-flex"
              style={{ backgroundColor: accent }}
            >
              {heroCta}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 text-white md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-white/10 bg-slate-950 px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {AGENCY_PAGES.map((p) => {
                const active = activePage === p.key;
                return (
                  <Link
                    key={p.key}
                    to={buildPagePath(basePath, p.key)}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold ${
                      active ? 'text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                    style={active ? { backgroundColor: accent } : undefined}
                  >
                    {p.label}
                  </Link>
                );
              })}
              <Link
                to={buildPagePath(basePath, 'contact')}
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {heroCta}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== PAGE 1: HOME (/) ==================== */}
        {activePage === 'home' && (
          <>
            {/* Hero */}
            <section
              className="relative flex min-h-[64vh] items-center overflow-hidden bg-slate-950 py-12 text-white sm:py-16 md:min-h-[82vh]"
              style={{ backgroundColor: primary }}
            >
              <img
                src={heroImageSrc}
                alt={business_name}
                referrerPolicy="no-referrer"
                onError={handleImgError}
                className="absolute inset-0 h-full w-full object-cover opacity-65 brightness-105 contrast-[1.03]"
              />
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full opacity-25 blur-3xl"
                style={{ backgroundColor: accent }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-slate-900/10" />

              <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur">
                      <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
                      {heroBadge}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rating} ★ / {reviewCount}+
                    </span>
                  </div>

                  <h1
                    className="mt-6 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl"
                    style={headingStyle}
                  >
                    {heroTitle}
                  </h1>

                  <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg">
                    {heroSub}
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-xl transition hover:opacity-90 sm:w-auto"
                        style={{ backgroundColor: accent }}
                      >
                        <MessageCircle className="h-4 w-4" />
                        {heroCta}
                      </a>
                    ) : (
                      <Link
                        to={buildPagePath(basePath, 'contact')}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-xl transition hover:opacity-90 sm:w-auto"
                        style={{ backgroundColor: accent }}
                      >
                        {heroCta}
                      </Link>
                    )}
                    <Link
                      to={buildPagePath(basePath, 'services')}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
                    >
                      {secondaryCta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* Marquee Ticker Strip */}
            <div className="overflow-hidden py-3 text-white" style={{ backgroundColor: accent }}>
              <div className="animate-marquee items-center gap-10 whitespace-nowrap">
                {[...marqueeItems, ...marqueeItems].map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats Bar (bg-slate-900) */}
            <section className="bg-slate-900 py-10 text-white">
              <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 px-4 sm:px-6 md:grid-cols-4 md:divide-x md:divide-y-0 lg:px-8">
                {stats.map((stat, idx) => (
                  <div key={idx} className="p-4 text-center md:p-5">
                    <p className="text-2xl font-black sm:text-3xl" style={{ ...headingStyle, color: accent }}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Services Horizontal Cards Slider (all services) */}
            <section className="bg-white py-12 md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                      Capabilities
                    </p>
                    <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-4xl" style={headingStyle}>
                      Our Services
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden items-center gap-1.5 sm:flex">
                      <button
                        type="button"
                        onClick={() => scrollServices(-1)}
                        aria-label="Scroll services left"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollServices(1)}
                        aria-label="Scroll services right"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    <Link
                      to={buildPagePath(basePath, 'services')}
                      className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                      style={{ color: accent }}
                    >
                      Explore All {services.length} Services →
                    </Link>
                  </div>
                </div>

                <div
                  ref={servicesSliderRef}
                  className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:gap-5 sm:px-0 sm:pb-4"
                >
                  {services.map((service, idx) => {
                    const title = service.title || service.name || 'Service';
                    const desc = service.desc || service.description || '';
                    const imgSrc = resolveImageSrc(
                      service.image || service,
                      FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length]
                    );
                    const inquireWa = buildWhatsappUrl(
                      contact.whatsapp,
                      business_name,
                      `Hi ${business_name}, I'd like to inquire about ${title}.`
                    );
                    return (
                      <div
                        key={idx}
                        className="flex w-[285px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:w-[310px]"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={imgSrc}
                            alt={title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImgError(e, FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length])}
                            className="h-full w-full object-cover"
                          />
                          {(service.category || service.tag) && (
                            <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                              {service.category || service.tag}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">{title}</h3>
                          <p className="mb-4 line-clamp-2 text-sm text-slate-600">{desc}</p>
                          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {service.price_hint || service.price || 'Custom Quote'}
                            </span>
                            {inquireWa && (
                              <a
                                href={inquireWa}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold"
                                style={{ color: accent }}
                              >
                                Inquire →
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Featured Work Preview (2-column showcase) */}
            {galleryItems.length > 0 && (
              <section className="bg-slate-950 py-12 text-white md:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end md:mb-10">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                        Case Studies
                      </p>
                      <h2 className="mt-1.5 text-2xl font-extrabold sm:text-4xl" style={headingStyle}>
                        Featured Work
                      </h2>
                    </div>
                    <Link
                      to={buildPagePath(basePath, 'work')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-white"
                    >
                      View Full Work →
                    </Link>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    {galleryItems.slice(0, 2).map((item, idx) => (
                      <Link
                        key={idx}
                        to={buildPagePath(basePath, 'work')}
                        className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-white/25"
                      >
                        <div className="aspect-[16/10] overflow-hidden bg-slate-900">
                          <img
                            src={item.src}
                            alt={item.caption}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImgError(e, FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length])}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex items-center justify-between p-5">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                              {item.category}
                            </p>
                            <h3 className="mt-1 text-lg font-bold text-white">{item.caption}</h3>
                          </div>
                          <ArrowUpRight className="h-5 w-5 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Reviews Strip (bg-slate-50) */}
            {rawReviews.length > 0 && (
              <section className="bg-slate-50 py-12 md:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                        Client Reviews
                      </p>
                      <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl" style={headingStyle}>
                        What Brands Say About Us
                      </h2>
                    </div>
                  </div>
                  <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
                    {rawReviews.map((review, idx) => (
                      <blockquote
                        key={idx}
                        className="relative flex h-full w-[85vw] shrink-0 snap-start flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:w-auto"
                      >
                        <Quote className="pointer-events-none absolute -right-2 -top-2 h-14 w-14 text-slate-100" />
                        <div className="flex gap-0.5 text-amber-400">
                          {[...Array(5)].map((_, s) => (
                            <Star key={s} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                          “{review.text || review.quote}”
                        </p>
                        <footer className="mt-5 border-t border-slate-100 pt-3 text-xs font-bold text-slate-900">
                          {review.author || review.name}
                          {(review.treatment || review.role) && (
                            <span className="ml-1.5 font-normal text-slate-500">
                              · {review.treatment || review.role}
                            </span>
                          )}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* ==================== PAGE 2: SERVICES (/services) ==================== */}
        {activePage === 'services' && (
          <>
            <SubPageBanner
              title="Our Services & Capabilities"
              subtitle="Full-funnel digital and influencer marketing built to deliver measurable business growth."
              pageLabel="Services"
              basePath={basePath}
              accent={accent}
              primary={primary}
              heroImageSrc={heroImageSrc}
            />

            <section className="bg-white py-12 md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Category Filter Pills (horizontal scroll on mobile) */}
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                    {serviceCategories.map((cat) => {
                      const active = selectedServiceCat === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedServiceCat(cat)}
                          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                            active
                              ? 'text-white shadow'
                              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                          style={active ? { backgroundColor: accent } : undefined}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {filteredServices.length} of {services.length} services
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredServices.map((service, idx) => {
                    const title = service.title || service.name || 'Service';
                    const desc = service.desc || service.description || '';
                    const imgSrc = resolveImageSrc(
                      service.image || service,
                      FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length]
                    );
                    const inquireWa = buildWhatsappUrl(
                      contact.whatsapp,
                      business_name,
                      `Hi ${business_name}, I would like to inquire about "${title}".`
                    );
                    return (
                      <div
                        key={idx}
                        className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={imgSrc}
                            alt={title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImgError(e, FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length])}
                            className="h-full w-full object-cover"
                          />
                          {(service.category || service.tag) && (
                            <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                              {service.category || service.tag}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h2 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">{title}</h2>
                          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {service.price_hint || service.price || 'Custom Quote'}
                            </span>
                            {inquireWa && (
                              <a
                                href={inquireWa}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold"
                                style={{ color: accent }}
                              >
                                Inquire →
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4-Step Campaign Process (bg-slate-950) */}
            <section className="bg-slate-950 py-12 text-white md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                    Execution Roadmap
                  </p>
                  <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl" style={headingStyle}>
                    4-Step Campaign Process
                  </h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {processSteps.map((step, idx) => (
                    <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {step.step || String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-4 text-base font-bold text-white">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{step.desc || step.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* FAQ Accordion (bg-slate-50) */}
            {faqs.length > 0 && (
              <section className="bg-slate-50 py-12 md:py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                  <h2 className="mb-8 text-center text-2xl font-extrabold text-slate-900 sm:text-3xl" style={headingStyle}>
                    Frequently Asked Questions
                  </h2>
                  <FaqAccordion items={faqs} accent={accent} />
                </div>
              </section>
            )}
          </>
        )}

        {/* ==================== PAGE 3: WORK (/work) ==================== */}
        {activePage === 'work' && (
          <>
            <SubPageBanner
              title="Campaign Work & Showcase"
              subtitle="Selected brand campaigns, creator collaborations, and high-converting digital launches."
              pageLabel="Work"
              basePath={basePath}
              accent={accent}
              primary={primary}
              heroImageSrc={heroImageSrc}
            />

            {/* Bento Visual Gallery */}
            <section className="bg-white py-12 md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {galleryItems.map((item, idx) => (
                    <div
                      key={idx}
                      className={`group relative overflow-hidden rounded-2xl bg-slate-950 shadow-md ${
                        idx === 0 ? 'sm:col-span-2 lg:col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.caption}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImgError(e, FALLBACK_AGENCY_IMAGES[idx % FALLBACK_AGENCY_IMAGES.length])}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                            {item.category}
                          </span>
                          <p className="text-base font-bold">{item.caption}</p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 shrink-0 opacity-80" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Metrics & Highlights Band (bg-slate-950) */}
            <section className="bg-slate-950 py-12 text-white md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {stats.map((stat, idx) => (
                    <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                      <p className="text-3xl font-black" style={{ ...headingStyle, color: accent }}>
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-300">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                {aboutHighlights.length > 0 && (
                  <div className="mt-10 border-t border-white/10 pt-8">
                    <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                      Why Brands Choose Us
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {aboutHighlights.map((h, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: accent }} />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Client Reviews Grid */}
            {rawReviews.length > 0 && (
              <section className="bg-white py-12 md:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <h2 className="mb-8 text-2xl font-extrabold text-slate-900 sm:text-3xl" style={headingStyle}>
                    Client Testimonials
                  </h2>
                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {rawReviews.map((review, idx) => (
                      <blockquote key={idx} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex gap-0.5 text-amber-400">
                            {[...Array(5)].map((_, s) => (
                              <Star key={s} className="h-4 w-4 fill-current" />
                            ))}
                          </div>
                          {(review.treatment || review.role) && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                              {review.treatment || review.role}
                            </span>
                          )}
                        </div>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                          “{review.text || review.quote}”
                        </p>
                        <footer className="mt-5 border-t border-slate-200 pt-3 text-xs font-bold text-slate-900">
                          {review.author || review.name}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* ==================== PAGE 4: ABOUT (/about) ==================== */}
        {activePage === 'about' && (
          <>
            <SubPageBanner
              title={`About ${business_name}`}
              subtitle="The strategists, creators, and performance marketers behind the work."
              pageLabel="About"
              basePath={basePath}
              accent={accent}
              primary={primary}
              heroImageSrc={heroImageSrc}
            />

            {/* Two-Column Agency Story */}
            <section className="bg-white py-12 md:py-16">
              <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                <div className="space-y-5 lg:col-span-6">
                  <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl" style={headingStyle}>
                    Our Story
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {aboutData.story ||
                      `${business_name} partners with ambitious brands to build standout digital presence, authentic creator campaigns, and predictable customer acquisition.`}
                  </p>
                  {aboutData.mission && (
                    <div
                      className="rounded-r-2xl border-l-4 bg-slate-50 p-5"
                      style={{ borderColor: accent }}
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                        Our Mission
                      </p>
                      <p className="mt-1.5 text-sm italic text-slate-800">“{aboutData.mission}”</p>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-6">
                  <img
                    src={aboutImage}
                    alt={business_name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={handleImgError}
                    className="h-80 w-full rounded-2xl object-cover shadow-xl"
                  />
                </div>
              </div>
            </section>

            {/* Highlights Checklist (2x3 grid) */}
            {aboutHighlights.length > 0 && (
              <section className="bg-slate-50 py-12 md:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <h2 className="mb-8 text-2xl font-extrabold text-slate-900 sm:text-3xl" style={headingStyle}>
                    Why Partner With Us
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {aboutHighlights.map((h, idx) => (
                      <div key={idx} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${accent}18`, color: accent }}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </span>
                        <span className="text-sm font-semibold text-slate-800">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Leadership & Team (bg-slate-950) */}
            <section className="bg-slate-950 py-12 text-white md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                  Leadership &amp; Team
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl" style={headingStyle}>
                  Meet the People Behind the Campaigns
                </h2>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {(teamMembers.length > 0
                    ? teamMembers
                    : [{ name: 'Founder & Strategist', role: 'Leadership', bio: 'Driving measurable growth through creative campaigns.' }]
                  ).map((member, idx) => (
                    <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                      <div className="flex items-center gap-4">
                        {member.image ? (
                          <img
                            src={resolveImageSrc(member.image, '')}
                            alt={member.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={handleImgError}
                            className="h-16 w-16 rounded-full object-cover ring-2 ring-white/20"
                          />
                        ) : (
                          <div
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {(member.name || 'T').charAt(0)}
                          </div>
                        )}
                        <div>
                          <h3 className="text-base font-bold text-white">{member.name}</h3>
                          {member.role && (
                            <p className="text-xs font-semibold" style={{ color: accent }}>
                              {member.role}
                            </p>
                          )}
                          {member.experience && <p className="text-[11px] text-slate-400">{member.experience}</p>}
                        </div>
                      </div>
                      {member.bio && <p className="mt-4 text-sm leading-relaxed text-slate-300">{member.bio}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ==================== PAGE 5: CONTACT (/contact) ==================== */}
        {activePage === 'contact' && (
          <>
            <SubPageBanner
              title="Start a Campaign"
              subtitle="Tell us about your brand and goals. Our team replies promptly on WhatsApp and email."
              pageLabel="Contact"
              basePath={basePath}
              accent={accent}
              primary={primary}
              heroImageSrc={heroImageSrc}
            />

            <section className="bg-white py-12 md:py-16">
              <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Left: Interactive WhatsApp Inquiry Form */}
                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl" style={headingStyle}>
                      Quick Campaign Inquiry
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Submitting opens a pre-filled WhatsApp message directly to our team.
                    </p>

                    {formSent && (
                      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                        Inquiry prepared! If WhatsApp didn&apos;t open automatically, tap the floating chat button.
                      </div>
                    )}

                    <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">Name *</label>
                          <input
                            type="text"
                            required
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            placeholder="Your full name"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">Brand / Company</label>
                          <input
                            type="text"
                            value={contactForm.brand}
                            onChange={(e) => setContactForm({ ...contactForm, brand: e.target.value })}
                            placeholder="Company name"
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Campaign Goal</label>
                        <input
                          type="text"
                          value={contactForm.goal}
                          onChange={(e) => setContactForm({ ...contactForm, goal: e.target.value })}
                          placeholder="e.g. Influencer launch, Meta ads, website redesign"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                        <textarea
                          rows={4}
                          required
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          placeholder="Tell us about your timeline and objectives…"
                          className="w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-md hover:opacity-90"
                        style={{ backgroundColor: accent }}
                      >
                        <Send className="h-4 w-4" />
                        Send via WhatsApp
                      </button>
                    </form>
                  </div>
                </div>

                {/* Right: Contact Info Cards */}
                <div className="space-y-4 lg:col-span-5">
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundColor: accent }}>
                        <Phone className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Phone</p>
                        <p className="text-sm font-bold text-slate-900">{contact.phone}</p>
                      </div>
                    </a>
                  )}
                  {waUrl && (
                    <a href={waUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                        <MessageCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">WhatsApp</p>
                        <p className="text-sm font-bold text-slate-900">Start Instant Chat</p>
                      </div>
                    </a>
                  )}
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Email</p>
                        <p className="truncate text-sm font-bold text-slate-900">{contact.email}</p>
                      </div>
                    </a>
                  )}
                  {contact.address && (
                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-800">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Office</p>
                        <p className="text-sm font-medium text-slate-800">{contact.address}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-800">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hours</p>
                      <p className="text-sm font-medium text-slate-800">{hours}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-Width Embedded Google Map */}
            {mapEmbedUrl && (
              <section className="bg-slate-50 py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                      <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <MapPin className="h-4 w-4" style={{ color: accent }} />
                        {contact.address || business_name}
                      </span>
                      {directionsUrl && (
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white"
                          style={{ backgroundColor: accent }}
                        >
                          Get Directions <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <iframe
                      title={`${business_name} Location Map`}
                      src={mapEmbedUrl}
                      className="h-80 w-full border-0 md:h-96"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Persistent Conversion CTA Banner (shared across all 5 pages) */}
      <section className="bg-white py-10 md:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white shadow-xl sm:px-12"
            style={{ background: `linear-gradient(125deg, #0f172a 0%, ${accent} 145%)` }}
          >
            <h2 className="text-2xl font-extrabold sm:text-4xl" style={headingStyle}>
              {content.cta_title || 'Ready to launch your next big campaign?'}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
              {content.cta_text || 'Talk directly with our growth team on WhatsApp or book a quick strategy call.'}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white shadow-lg hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              )}
              <Link
                to={buildPagePath(basePath, 'contact')}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                Start a Campaign
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Persistent 4-Column Dark Footer */}
      <footer className="border-t border-white/10 bg-slate-950 px-4 pb-8 pt-12 text-slate-300 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandSlot
              logoUrl={content?.logo_url}
              businessName={business_name}
              accent={accent}
              logoFailed={logoFailed}
              onLogoError={() => setLogoFailed(true)}
            />
            {content.tagline && typeof content.tagline === 'string' && (
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">{content.tagline}</p>
            )}
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-white">{rating}</span>
              <span className="text-slate-400">· {reviewCount}+ reviews</span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Pages</p>
            <ul className="mt-4 space-y-2 text-xs">
              {AGENCY_PAGES.map((p) => (
                <li key={p.key}>
                  <Link to={buildPagePath(basePath, p.key)} className="text-slate-400 hover:text-white">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Services</p>
            <ul className="mt-4 space-y-2 text-xs">
              {services.slice(0, 4).map((s, idx) => (
                <li key={idx}>
                  <Link to={buildPagePath(basePath, 'services')} className="text-slate-400 hover:text-white">
                    {s.title || s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Contact</p>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              {contact.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                  <a href={`tel:${contact.phone}`} className="hover:text-white">{contact.phone}</a>
                </li>
              )}
              {contact.email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-white">{contact.email}</a>
                </li>
              )}
              {contact.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                  <span>{contact.address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 {business_name}. All rights reserved.</p>
          <a href="https://abhiview.in" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
            Preview built by <span className="font-semibold text-white">AbhiView</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp CTA */}
      {waUrl && (
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
    </div>
  );
}
