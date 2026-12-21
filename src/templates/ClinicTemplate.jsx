import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Stethoscope,
  Plus,
  Minus,
  Star,
  Award,
  ExternalLink,
  CalendarCheck,
  Activity,
  Smile,
  HeartHandshake,
  Quote,
} from 'lucide-react';
import TemplateShell from './TemplateShell';
import { ContactMapAndForm } from './ContactMapAndForm';
import {
  buildDesignTokens,
  buildWhatsappUrl,
  resolveTemplatePages,
  buildPagePath,
  resolveMapEmbedUrl,
  resolveDirectionsUrl,
  formatHours,
} from './templateUtils';

const SERVICE_ICONS = [
  Stethoscope,
  Smile,
  ShieldCheck,
  Activity,
  HeartPulse,
  Sparkles,
  CalendarCheck,
  HeartHandshake,
];

const FALLBACK_SERVICE_IMAGES = [
  'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
];

const FALLBACK_GALLERY = [
  {
    title: 'Modern Reception & Lounge',
    image:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Consultation Suite',
    image:
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Digital Diagnostics',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Sterile Care Room',
    image:
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
  },
];

const FALLBACK_DENTAL_IMAGE =
  'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80';

function resolveImageSrc(item, fallback = '') {
  if (!item) return fallback;
  if (typeof item === 'string') return item.trim() || fallback;
  return (
    item.url ||
    item.image ||
    item.src ||
    item.img ||
    item.photo ||
    ''
  ).trim() || fallback;
}

function handleImgError(e, fallback = FALLBACK_DENTAL_IMAGE) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') {
    img.style.display = 'none';
    return;
  }
  img.dataset.fallbackApplied = 'true';
  img.src = fallback;
}

function getServiceTitle(service) {
  if (!service) return 'Treatment';
  if (typeof service === 'string') return service;
  return service.title || service.name || 'Treatment';
}

function getServiceDesc(service) {
  if (!service || typeof service === 'string') return '';
  return service.description || service.desc || '';
}

function MobileStackedServiceCarousel({ services = [], contact, business_name, tokens, basePath }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const count = services.length;

  if (!count) return null;

  function prev() {
    setActiveIdx((i) => (i - 1 + count) % count);
  }
  function next() {
    setActiveIdx((i) => (i + 1) % count);
  }

  return (
    <div className="md:hidden">
      <div className="relative mx-auto h-[370px] w-full overflow-hidden">
        {services.map((service, idx) => {
          const offset = (idx - activeIdx + count) % count;
          let slot = 'hidden';
          if (offset === 0) slot = 'center';
          else if (offset === 1) slot = 'right';
          else if (offset === count - 1) slot = 'left';

          if (slot === 'hidden') return null;

          const title = getServiceTitle(service);
          const desc = getServiceDesc(service);
          const cardImg = resolveImageSrc(
            service.image || service,
            FALLBACK_SERVICE_IMAGES[idx % FALLBACK_SERVICE_IMAGES.length]
          );
          const priceHint = service.price_hint || service.price || service.duration || 'Consultation';
          const bookUrl = buildWhatsappUrl(
            contact.whatsapp,
            business_name,
            `Hello ${business_name}, I would like to book a slot for ${title}.`
          );

          const positionCls =
            slot === 'center'
              ? 'left-1/2 z-20 w-[78%] -translate-x-1/2 scale-100 opacity-100 blur-0 shadow-2xl'
              : slot === 'left'
              ? 'left-0 z-10 w-[72%] -translate-x-[18%] scale-[0.86] opacity-70 blur-[2.5px] shadow-md cursor-pointer'
              : 'right-0 z-10 w-[72%] translate-x-[18%] scale-[0.86] opacity-70 blur-[2.5px] shadow-md cursor-pointer';

          return (
            <div
              key={idx}
              onClick={() => {
                if (slot === 'left') prev();
                if (slot === 'right') next();
              }}
              className={`absolute top-2 flex h-[346px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-300 ease-out ${positionCls}`}
            >
              <div className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100">
                <img
                  src={cardImg}
                  alt={title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={handleImgError}
                  className="h-full w-full object-cover"
                />
                {service.category && (
                  <span
                    className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm"
                    style={{ color: tokens.primary }}
                  >
                    {service.category}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">
                  {title}
                </h3>
                <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {desc || 'Personalized care delivered with gentle modern techniques.'}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {priceHint}
                  </span>
                  {slot === 'center' && (
                    bookUrl ? (
                      <a
                        href={bookUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold"
                        style={{ color: tokens.accent }}
                      >
                        Book <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <Link
                        to={buildPagePath(basePath, 'contact')}
                        className="inline-flex items-center gap-1 text-xs font-bold"
                        style={{ color: tokens.accent }}
                      >
                        Book <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Carousel Controls */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous service"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-sm active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1.5">
          {services.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`Go to service ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === activeIdx ? 'w-5' : 'w-2 bg-slate-300'
              }`}
              style={i === activeIdx ? { backgroundColor: tokens.accent } : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next service"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-sm active:scale-95"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function FaqAccordion({ items = [], tokens }) {
  const [openIdx, setOpenIdx] = useState(0);

  if (!items.length) {
    return (
      <p className={`border border-slate-200 bg-white p-5 text-sm text-slate-500 ${tokens.cardRadius}`}>
        No frequently asked questions added yet. Message us on WhatsApp for quick answers.
      </p>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={idx}
            className={`overflow-hidden border bg-white transition-all duration-200 ${
              isOpen
                ? 'border-slate-300 shadow-md'
                : 'border-slate-200 hover:border-slate-300'
            } ${tokens.cardRadius}`}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left"
            >
              <span className="text-sm font-semibold text-slate-900 sm:text-base">
                {item.q || item.question}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                  isOpen ? 'text-white' : 'bg-slate-100 text-slate-600'
                }`}
                style={isOpen ? { backgroundColor: tokens.primary } : undefined}
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            <div
              className={`grid transition-all duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a || item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ClinicTemplate({ demo, subPath = '', basePath = '' }) {
  const { business_name = 'Medical Clinic', contact = {}, design = {}, content = {} } = demo || {};
  const tokens = buildDesignTokens(design, {
    primary: '#0f5c52',
    accent: '#d97706',
    fontHeading: 'Lora',
    heroLayout: 'full-width',
  });

  const pages = resolveTemplatePages(design, 'clinic');
  const activePage = pages.includes(subPath) ? subPath : 'home';

  const waUrl = buildWhatsappUrl(
    contact.whatsapp,
    business_name,
    `Hello ${business_name}, I would like to book an appointment.`
  );

  const services = Array.isArray(demo?.content?.services) ? demo.content.services : [];
  const rawReviews =
    Array.isArray(content.reviews) && content.reviews.length > 0
      ? content.reviews
      : Array.isArray(content.testimonials)
      ? content.testimonials
      : [];
  const faqs = Array.isArray(content.faqs) ? content.faqs : [];
  const normalizedGallery = (
    Array.isArray(content.gallery) && content.gallery.length > 0
      ? content.gallery
      : FALLBACK_GALLERY
  )
    .map((item) => ({
      src: resolveImageSrc(item, ''),
      caption:
        typeof item === 'string'
          ? business_name
          : item?.caption || item?.title || item?.alt || business_name,
    }))
    .filter((item) => Boolean(item.src));

  const hours = formatHours(content.hours || contact.hours, 'Mon–Sat: 9:30 AM – 8:00 PM');
  const mapEmbedUrl = resolveMapEmbedUrl(contact);
  const directionsUrl = resolveDirectionsUrl(contact, business_name);

  const rating = content.rating || '5.0';
  const reviewCount =
    content.review_count || (rawReviews.length > 0 ? `${rawReviews.length}+` : '100+');

  const stats =
    Array.isArray(content.stats) && content.stats.length >= 4
      ? content.stats.slice(0, 4)
      : Array.isArray(content.stats) && content.stats.length > 0
      ? [
          ...content.stats,
          ...[
            { label: 'Google Rating', value: `${rating}★` },
            { label: 'Patient Comfort', value: 'Painless' },
            { label: 'Open Weekly', value: '7 Days' },
            { label: 'Sterilization', value: '100%' },
          ].slice(0, 4 - content.stats.length),
        ]
      : [
          { value: `${rating}★`, label: 'Google Rating' },
          { value: '7 Days', label: 'Available Weekly' },
          { value: '100%', label: 'Sterilized Care' },
          { value: 'Painless', label: 'Gentle Methods' },
        ];

  const marqueeItems =
    Array.isArray(content.marquee_items) && content.marquee_items.length > 0
      ? content.marquee_items
      : services.length > 0
      ? services.map(getServiceTitle)
      : [
          'Compassionate Care',
          'Same-Day Appointments',
          'Modern Diagnostics',
          'Experienced Doctors',
          'Transparent Pricing',
        ];

  const aboutData =
    content.about && typeof content.about === 'object'
      ? content.about
      : {
          title: content.about_title || `About ${business_name}`,
          story: content.about_text || '',
          mission: '',
          highlights: [],
          team: [],
        };

  const heroImageSrc = resolveImageSrc(content.hero_image, '');
  const aboutImage = resolveImageSrc(
    aboutData.image,
    heroImageSrc || FALLBACK_DENTAL_IMAGE
  );
  const aboutHighlights =
    Array.isArray(aboutData.highlights) && aboutData.highlights.length > 0
      ? aboutData.highlights
      : [
          'Experienced, patient-first doctors',
          'Strict hospital-grade sterilization',
          'Transparent treatment estimates',
          'Flexible morning & evening slots',
        ];

  const processSteps =
    Array.isArray(content.process) && content.process.length > 0
      ? content.process.slice(0, 4)
      : [
          {
            step: '01',
            title: 'Book a Slot',
            description: 'Message us on WhatsApp or call to reserve a convenient time.',
          },
          {
            step: '02',
            title: 'Consultation',
            description: 'Unrushed examination and clear explanation of your options.',
          },
          {
            step: '03',
            title: 'Painless Treatment',
            description: 'Gentle modern care with strict hygiene and comfort protocols.',
          },
          {
            step: '04',
            title: 'Follow-Up',
            description: 'Dedicated check-ins to ensure smooth, lasting recovery.',
          },
        ];

  const heroTitle = content.hero_headline || content.tagline || business_name;
  const heroSubtitle =
    content.subtext ||
    content.hero_subheadline ||
    'Trusted, gentle healthcare designed around your family’s comfort and long-term wellbeing.';
  const heroBadge = content.badge || content.tagline || 'Trusted Local Clinic';
  const heroCtaText = content.cta_text || content.hero_cta || 'Book Appointment';

  const serviceCategories = Array.from(
    new Set(services.map((s) => s.category || 'Treatments'))
  );

  // Services page interactive filter state
  const [selectedServiceCat, setSelectedServiceCat] = useState('All');
  const filteredServices = services.filter((s) => {
    if (selectedServiceCat === 'All') return true;
    return (s.category || 'Treatments') === selectedServiceCat;
  });

  return (
    <TemplateShell
      businessName={business_name}
      tagline={typeof content.tagline === 'string' ? content.tagline : ''}
      contact={contact}
      content={content}
      tokens={tokens}
      pages={pages}
      activePage={activePage}
      basePath={basePath}
      ctaLabel={heroCtaText}
      ctaHref={waUrl || buildPagePath(basePath, 'contact')}
      waUrl={waUrl}
      waLabel="Chat with us"
      logoIcon={<HeartPulse className="h-5 w-5" />}
      bgClass="bg-white text-slate-800"
    >
      {/* ==================== HOME ==================== */}
      {activePage === 'home' && (
        <>
          {/* 1. Full-Bleed Hero Banner */}
          <section className="relative flex min-h-[62vh] items-center overflow-hidden bg-slate-950 pb-14 pt-12 text-white md:min-h-[82vh] md:pb-20 md:pt-14">
            {heroImageSrc && (
              <img
                src={heroImageSrc}
                alt={business_name}
                onError={handleImgError}
                className="absolute inset-0 h-full w-full object-cover opacity-60"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/65 to-slate-900/30" />
            <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <span
                  className={`inline-flex items-center gap-2 border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-sm ${tokens.badgeRadius}`}
                >
                  <ShieldCheck className="h-4 w-4" style={{ color: tokens.accent }} />
                  {heroBadge}
                </span>

                <h1
                  className="mt-4 text-[28px] font-bold leading-tight tracking-tight sm:mt-5 sm:text-4xl lg:text-6xl"
                  style={tokens.headingStyle}
                >
                  {heroTitle}
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base lg:text-lg">
                  {heroSubtitle}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-90 sm:w-auto ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.accent }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      {heroCtaText}
                    </a>
                  ) : (
                    <Link
                      to={buildPagePath(basePath, 'contact')}
                      className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-90 sm:w-auto ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.accent }}
                    >
                      {heroCtaText}
                    </Link>
                  )}
                  <Link
                    to={buildPagePath(basePath, 'services')}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto ${tokens.buttonRadius}`}
                  >
                    Explore Treatments
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Frosted Light Glassmorphic Stats Bar */}
          <div className="relative z-20 -mt-8 px-4 sm:px-6 md:-mt-10 lg:px-8">
            <div
              className={`mx-auto grid max-w-7xl grid-cols-2 divide-y divide-slate-200/70 border border-white/90 bg-white/75 shadow-[0_12px_40px_rgba(15,23,42,0.10)] ring-1 ring-slate-900/5 backdrop-blur-xl md:grid-cols-4 md:divide-x md:divide-y-0 ${tokens.cardRadius}`}
            >
              {stats.map((stat, idx) => (
                <div key={idx} className="p-4 text-center md:p-6">
                  <p
                    className="text-xl font-extrabold tracking-tight sm:text-2xl md:text-3xl"
                    style={{ ...tokens.headingStyle, color: tokens.primary }}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600 sm:text-[11px]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Solid Accent Marquee Strip */}
          <div
            className="mt-8 overflow-hidden py-3 text-white shadow-inner"
            style={{ backgroundColor: tokens.accent }}
          >
            <div className="animate-marquee items-center gap-10 whitespace-nowrap">
              {[...marqueeItems, ...marqueeItems].map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em]"
                >
                  <Sparkles className="h-3.5 w-3.5 opacity-90" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* 4. Services / Treatments (Uniform 4-Column Grid on Dot-Pattern Surface) */}
          <section className="bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] py-10 [background-size:20px_20px] md:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end md:mb-10">
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: tokens.accent }}
                  >
                    Comprehensive Care
                  </p>
                  <h2
                    className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl"
                    style={tokens.headingStyle}
                  >
                    {content.services_title || 'Our Treatments & Services'}
                  </h2>
                </div>
                <Link
                  to={buildPagePath(basePath, 'services')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                  style={{ color: tokens.primary }}
                >
                  View All Treatments
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {services.length > 0 ? (
                <>
                  {/* Mobile: 3D Stacked Carousel with Blurred Side Cards */}
                  <MobileStackedServiceCarousel
                    services={services}
                    contact={contact}
                    business_name={business_name}
                    tokens={tokens}
                    basePath={basePath}
                  />

                  {/* Tablet / Desktop: Uniform 4-Column Grid */}
                  <div className="hidden gap-5 md:grid md:grid-cols-2 lg:grid-cols-4">
                    {services.map((service, idx) => {
                      const title = getServiceTitle(service);
                      const desc = getServiceDesc(service);
                      const cardImg = resolveImageSrc(
                        service.image || service,
                        FALLBACK_SERVICE_IMAGES[idx % FALLBACK_SERVICE_IMAGES.length]
                      );
                      const priceHint = service.price_hint || service.price || service.duration || 'Consultation';
                      const bookUrl = buildWhatsappUrl(
                        contact.whatsapp,
                        business_name,
                        `Hello ${business_name}, I would like to book a slot for ${title}.`
                      );

                      return (
                        <div
                          key={idx}
                          className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                        >
                          <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                            <img
                              src={cardImg}
                              alt={title}
                              loading="lazy"
                              onError={handleImgError}
                              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                            {service.category && (
                              <span
                                className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm"
                                style={{ color: tokens.primary }}
                              >
                                {service.category}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col p-5">
                            <h3 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">
                              {title}
                            </h3>
                            <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
                              {desc || 'Personalized care delivered with gentle modern techniques.'}
                            </p>

                            <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                {priceHint}
                              </span>
                              {bookUrl ? (
                                <a
                                  href={bookUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold transition hover:opacity-80"
                                  style={{ color: tokens.accent }}
                                >
                                  Book <ArrowRight className="h-3.5 w-3.5" />
                                </a>
                              ) : (
                                <Link
                                  to={buildPagePath(basePath, 'contact')}
                                  className="inline-flex items-center gap-1 text-xs font-bold"
                                  style={{ color: tokens.accent }}
                                >
                                  Book <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  Treatments list coming soon. Message us on WhatsApp for details.
                </div>
              )}
            </div>
          </section>

          {/* 5. About & Process (Crisp White with Tinted Icon Badges) */}
          <section className="bg-white py-12 md:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="relative">
                    <div className={`aspect-[4/3] overflow-hidden shadow-lg ${tokens.imageRadius}`}>
                      <img
                        src={aboutImage}
                        alt={`Inside ${business_name}`}
                        loading="lazy"
                        onError={handleImgError}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div
                      className={`absolute -bottom-4 left-4 flex items-center gap-2.5 border border-slate-200 bg-white px-4 py-2.5 shadow-lg ${tokens.cardRadius}`}
                    >
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${tokens.accent}18`, color: tokens.accent }}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{rating}★ Rated</p>
                        <p className="text-[11px] text-slate-500">{reviewCount} reviews</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: tokens.accent }}
                  >
                    Why Choose Us
                  </p>
                  <h2
                    className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl"
                    style={tokens.headingStyle}
                  >
                    {aboutData.title || `Why Families Trust ${business_name}`}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {aboutData.story ||
                      content.about_text ||
                      `At ${business_name}, we combine modern medical standards with a calm, reassuring patient experience.`}
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {aboutHighlights.map((highlight, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-3 border border-slate-200 bg-slate-50 p-3.5 ${tokens.cardRadius}`}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${tokens.accent}15`, color: tokens.accent }}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold text-slate-800 sm:text-sm">
                          {highlight}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Link
                    to={buildPagePath(basePath, 'about')}
                    className={`mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 ${tokens.buttonRadius}`}
                    style={{ backgroundColor: tokens.primary }}
                  >
                    Meet the Team
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* 4-Step Patient Journey */}
              <div className="mt-14 border-t border-slate-100 pt-12">
                <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <p
                      className="text-xs font-bold uppercase tracking-[0.2em]"
                      style={{ color: tokens.accent }}
                    >
                      How It Works
                    </p>
                    <h2
                      className="mt-1 text-2xl font-bold text-slate-900"
                      style={tokens.headingStyle}
                    >
                      Simple 4-Step Patient Journey
                    </h2>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {processSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`flex h-full flex-col border border-slate-200 bg-slate-50/60 p-5 transition hover:bg-white hover:shadow-md ${tokens.cardRadius}`}
                    >
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black"
                        style={{ backgroundColor: `${tokens.accent}18`, color: tokens.accent }}
                      >
                        {step.step || String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-3.5 text-base font-bold text-slate-900">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {step.description || step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 6. Soft Tinted Glassmorphic Reviews Section */}
          <section
            className="border-y border-slate-200/70 py-12 md:py-16"
            style={{
              background: `linear-gradient(135deg, ${tokens.primary}10 0%, #f8fafc 50%, ${tokens.accent}10 100%)`,
            }}
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: tokens.accent }}
                  >
                    Verified Reviews
                  </p>
                  <h2
                    className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl"
                    style={tokens.headingStyle}
                  >
                    Loved by Patients Across the Neighborhood
                  </h2>
                </div>

                <div className="inline-flex items-center gap-3 rounded-2xl border border-white/90 bg-white/75 px-4 py-2.5 shadow-sm ring-1 ring-slate-900/5 backdrop-blur-xl">
                  <span className="text-2xl font-black" style={{ color: tokens.primary }}>
                    {rating}
                  </span>
                  <div>
                    <div className="flex gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-[11px] font-medium text-slate-500">
                      {reviewCount} Google Reviews
                    </p>
                  </div>
                </div>
              </div>

              {rawReviews.length > 0 ? (
                <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
                  {rawReviews.map((review, idx) => {
                    const author = review.author || review.name || 'Verified Patient';
                    const quote = review.text || review.quote || '';
                    return (
                      <blockquote
                        key={idx}
                        className={`relative flex h-full w-[85vw] shrink-0 snap-start flex-col overflow-hidden border border-white/90 bg-white/75 p-6 shadow-sm ring-1 ring-slate-900/5 backdrop-blur-xl transition hover:bg-white hover:shadow-md md:w-auto ${tokens.cardRadius}`}
                      >
                        <Quote className="pointer-events-none absolute -right-2 -top-2 h-14 w-14 text-slate-200/70" />
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex gap-0.5 text-amber-400">
                            {[...Array(5)].map((_, s) => (
                              <Star key={s} className="h-4 w-4 fill-current" />
                            ))}
                          </div>
                          {(review.treatment || review.role) && (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              {review.treatment || review.role}
                            </span>
                          )}
                        </div>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                          “{quote}”
                        </p>
                        <footer className="mt-5 flex items-center gap-3 border-t border-slate-200/70 pt-3.5">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: tokens.primary }}
                          >
                            {author.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold text-slate-900">{author}</span>
                        </footer>
                      </blockquote>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-600">Rated {rating}★ by happy patients.</p>
              )}
            </div>
          </section>

          {/* 7. Gallery & FAQ on Clean slate-50 Surface */}
          <section className="bg-slate-50 py-12 md:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: tokens.accent }}
                  >
                    Inside Our Clinic
                  </p>
                  <h2
                    className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl"
                    style={tokens.headingStyle}
                  >
                    Modern, Hygienic Facilities
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {normalizedGallery.slice(0, 4).map((item, idx) => (
                  <div
                    key={idx}
                    className={`group relative h-40 overflow-hidden bg-slate-200 shadow-sm sm:h-56 ${tokens.imageRadius}`}
                  >
                    <img
                      src={item.src}
                      alt={item.caption}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) =>
                        handleImgError(
                          e,
                          FALLBACK_GALLERY[idx % FALLBACK_GALLERY.length].image
                        )
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    {item.caption && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-900 opacity-0 transition-opacity group-hover:opacity-100">
                        {item.caption}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {faqs.length > 0 && (
                <div className="mt-14 grid gap-8 border-t border-slate-200 pt-12 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <p
                      className="text-xs font-bold uppercase tracking-[0.2em]"
                      style={{ color: tokens.accent }}
                    >
                      Quick Answers
                    </p>
                    <h2
                      className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl"
                      style={tokens.headingStyle}
                    >
                      Frequently Asked Questions
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      Clear answers to common questions before your visit.
                    </p>
                    <Link
                      to={buildPagePath(basePath, 'faq')}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                      style={{ color: tokens.primary }}
                    >
                      View All FAQs <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="lg:col-span-8">
                    <FaqAccordion items={faqs.slice(0, 6)} tokens={tokens} />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 8. Location, Map & Bold Gradient CTA Banner */}
          <section className="bg-white py-12 md:py-16">
            <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
              <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg lg:grid-cols-12">
                <div className="min-h-[280px] bg-slate-200 lg:col-span-7">
                  {mapEmbedUrl ? (
                    <iframe
                      title={`${business_name} Location Map`}
                      src={mapEmbedUrl}
                      className="h-full min-h-[280px] w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-8 text-sm text-slate-500">
                      Visit us at our clinic location.
                    </div>
                  )}
                </div>

                <div
                  className="flex flex-col justify-center border-l border-slate-200/70 bg-white/80 p-7 backdrop-blur-xl lg:col-span-5 lg:p-9"
                  style={{
                    background: `linear-gradient(160deg, #ffffff 0%, ${tokens.primary}0d 100%)`,
                  }}
                >
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{ color: tokens.accent }}
                  >
                    Visit Our Clinic
                  </p>
                  <h2
                    className="mt-1.5 text-2xl font-bold text-slate-900"
                    style={tokens.headingStyle}
                  >
                    Location &amp; Hours
                  </h2>
                  <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
                    {contact.address && (
                      <li className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.primary }} />
                        <span>{contact.address}</span>
                      </li>
                    )}
                    {contact.phone && (
                      <li className="flex items-center gap-2.5">
                        <Phone className="h-4 w-4 shrink-0" style={{ color: tokens.primary }} />
                        <a href={`tel:${contact.phone}`} className="font-semibold text-slate-900 hover:underline">
                          {contact.phone}
                        </a>
                      </li>
                    )}
                    <li className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.primary }} />
                      <span>{hours}</span>
                    </li>
                  </ul>
                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-6 inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white shadow hover:opacity-90 ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.primary }}
                    >
                      Get Directions <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Bold Gradient CTA Card */}
              <div
                className="relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white shadow-xl sm:px-10 md:py-12"
                style={{
                  background: `linear-gradient(125deg, ${tokens.primary} 0%, #0f172a 100%)`,
                }}
              >
                <div
                  className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full opacity-30 blur-3xl"
                  style={{ backgroundColor: tokens.accent }}
                />
                <div className="relative mx-auto max-w-2xl">
                  <h2
                    className="text-2xl font-bold sm:text-4xl"
                    style={tokens.headingStyle}
                  >
                    {content.cta_title || 'Ready for a healthier, pain-free smile?'}
                  </h2>
                  <p className="mt-3 text-sm text-white/85 sm:text-base">
                    {content.cta_text ||
                      'Reserve your consultation slot today via WhatsApp or call our front desk directly.'}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        className={`inline-flex items-center gap-2 border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 ${tokens.buttonRadius}`}
                      >
                        <Phone className="h-4 w-4" />
                        Call Now
                      </a>
                    )}
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white shadow-lg hover:opacity-90 ${tokens.buttonRadius}`}
                        style={{ backgroundColor: tokens.accent }}
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp Booking
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ==================== ABOUT ==================== */}
      {activePage === 'about' && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: tokens.accent }}>
            About Our Clinic
          </p>
          <h1 className="mt-1.5 max-w-3xl text-3xl font-bold text-slate-900 sm:text-4xl" style={tokens.headingStyle}>
            {aboutData.title || `About ${business_name}`}
          </h1>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <p className="text-base leading-relaxed text-slate-600">
                {aboutData.story ||
                  content.about_text ||
                  `${business_name} is dedicated to compassionate, evidence-informed care tailored to every family member.`}
              </p>
              {aboutData.mission && (
                <div
                  className={`border p-5 ${tokens.cardRadius}`}
                  style={{ backgroundColor: `${tokens.primary}0d`, borderColor: `${tokens.primary}26` }}
                >
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: tokens.primary }}>
                    Our Mission
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{aboutData.mission}</p>
                </div>
              )}
              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                {aboutHighlights.map((h, idx) => (
                  <div key={idx} className={`flex items-start gap-2.5 border border-slate-200 bg-slate-50 p-4 ${tokens.cardRadius}`}>
                    <Award className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                    <span className="text-sm font-medium text-slate-800">{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className={`aspect-[4/3] overflow-hidden shadow-md ${tokens.imageRadius}`}>
                <img
                  src={aboutImage}
                  alt={business_name}
                  loading="lazy"
                  onError={handleImgError}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className={`mt-4 border border-slate-200 bg-slate-50 p-4 ${tokens.cardRadius}`}>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900">
                  <Clock className="h-4 w-4" style={{ color: tokens.primary }} />
                  Clinic Hours
                </p>
                <p className="mt-1.5 text-sm text-slate-600">{hours}</p>
              </div>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900" style={tokens.headingStyle}>
              Medical Team
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(Array.isArray(aboutData.team) && aboutData.team.length > 0
                ? aboutData.team
                : [
                    {
                      name: content.doctor_name || 'Lead Physician',
                      role: 'Chief Consultant',
                      bio: 'Committed to thorough consultations and personalized long-term treatment plans.',
                    },
                  ]
              ).map((member, idx) => (
                <div key={idx} className={`flex h-full flex-col border border-slate-200 bg-white p-6 shadow-sm ${tokens.cardRadius}`}>
                  {member.image ? (
                    <img
                      src={resolveImageSrc(member.image, '')}
                      alt={member.name || 'Doctor'}
                      loading="lazy"
                      onError={handleImgError}
                      className={`h-14 w-14 object-cover shadow-sm ${tokens.buttonRadius}`}
                    />
                  ) : (
                    <div
                      className={`flex h-11 w-11 items-center justify-center text-base font-bold text-white ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.primary }}
                    >
                      {(member.name || 'D').charAt(0)}
                    </div>
                  )}
                  <h3 className="mt-4 text-base font-bold text-slate-900">{member.name}</h3>
                  {member.role && (
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: tokens.accent }}>
                      {member.role}
                    </p>
                  )}
                  {member.bio && <p className="mt-2 text-sm leading-relaxed text-slate-600">{member.bio}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== SERVICES ==================== */}
      {activePage === 'services' && (
        <>
          {/* Dark Hero Banner */}
          <section className="relative overflow-hidden bg-slate-950 py-12 text-white md:py-16">
            {content.hero_image && (
              <img
                src={content.hero_image}
                alt={business_name}
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(120deg, rgba(2,6,23,0.92) 0%, ${tokens.primary}cc 100%)`,
              }}
            />
            <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end lg:px-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                  <Link to={buildPagePath(basePath, 'home')} className="hover:text-white">
                    Home
                  </Link>{' '}
                  / Services
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" style={tokens.headingStyle}>
                  {content.services_title || 'Our Treatments & Services'}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                  Comprehensive, gentle care tailored to your needs. Choose a specialty below and book instantly via WhatsApp.
                </p>
              </div>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex shrink-0 items-center gap-2 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-90 ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.accent }}
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Consultation
                </a>
              )}
            </div>
          </section>

          {/* Filter Pills & Uniform 4-Column Grid */}
          <section className="bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] py-12 [background-size:20px_20px] md:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                  {['All', ...serviceCategories].map((cat) => {
                    const active = selectedServiceCat === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedServiceCat(cat)}
                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                          active
                            ? 'text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                        style={active ? { backgroundColor: tokens.primary } : undefined}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Showing {filteredServices.length} of {services.length} treatments
                </span>
              </div>

              {filteredServices.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredServices.map((service, idx) => {
                    const title = getServiceTitle(service);
                    const desc = getServiceDesc(service);
                    const cat = service.category || 'Treatment';
                    const cardImg = resolveImageSrc(
                      service.image || service,
                      FALLBACK_SERVICE_IMAGES[idx % FALLBACK_SERVICE_IMAGES.length]
                    );
                    const priceHint =
                      service.price_hint || service.price || service.duration || 'Consultation';
                    const serviceWa = buildWhatsappUrl(
                      contact.whatsapp,
                      business_name,
                      `Hello ${business_name}, I would like to book a consultation for ${title}.`
                    );
                    return (
                      <div
                        key={idx}
                        className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={cardImg}
                            alt={title}
                            loading="lazy"
                            onError={handleImgError}
                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                          />
                          <span
                            className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm"
                            style={{ color: tokens.primary }}
                          >
                            {cat}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h2 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">
                            {title}
                          </h2>
                          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
                            {desc || 'Personalized care delivered with gentle modern techniques.'}
                          </p>
                          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              {priceHint}
                            </span>
                            {serviceWa && (
                              <a
                                href={serviceWa}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold hover:opacity-80"
                                style={{ color: tokens.accent }}
                              >
                                Book <ArrowRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  No treatments found in this category.
                </div>
              )}
            </div>
          </section>

          {/* Bottom Help Banner */}
          <section className="py-12 text-white" style={{ backgroundColor: tokens.primary }}>
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
              <div>
                <h2 className="text-2xl font-bold" style={tokens.headingStyle}>
                  Not sure which treatment is right for you?
                </h2>
                <p className="mt-1 text-sm text-white/80">
                  Share your concern with our team and we will guide you to the right consultation.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className={`inline-flex items-center gap-2 border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 ${tokens.buttonRadius}`}
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white shadow hover:opacity-90 ${tokens.buttonRadius}`}
                    style={{ backgroundColor: tokens.accent }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      {/* ==================== FAQ ==================== */}
      {activePage === 'faq' && (
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: tokens.accent }}>
              Help &amp; Guidance
            </p>
            <h1 className="mt-1.5 text-3xl font-bold text-slate-900 sm:text-4xl" style={tokens.headingStyle}>
              Frequently Asked Questions
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
              Everything you need to know before your first visit.
            </p>
          </div>
          <FaqAccordion items={faqs} tokens={tokens} />
        </section>
      )}

      {/* ==================== CONTACT ==================== */}
      {activePage === 'contact' && (
        <>
          {/* Dark Page Banner */}
          <section className="relative overflow-hidden bg-slate-950 pb-16 pt-12 text-white md:pb-20 md:pt-16">
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(120deg, rgba(2,6,23,0.94) 0%, ${tokens.primary}d9 100%)`,
              }}
            />
            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                <Link to={buildPagePath(basePath, 'home')} className="hover:text-white">
                  Home
                </Link>{' '}
                / Contact
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" style={tokens.headingStyle}>
                Get in Touch &amp; Book a Visit
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                Reach us instantly via WhatsApp, phone, or the inquiry form below. Our front desk replies promptly during clinic hours.
              </p>
            </div>
          </section>

          {/* 3 Overlapping Quick-Action Contact Cards */}
          <div className="relative z-20 -mt-10 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-3">
              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: tokens.primary }}
                  >
                    <Phone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Call Us
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {contact.phone}
                    </p>
                  </div>
                </a>
              )}
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      WhatsApp
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900">
                      Instant Booking Chat
                    </p>
                  </div>
                </a>
              )}
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: tokens.accent }}
                  >
                    <Mail className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Email
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {contact.email}
                    </p>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Main Split: Hours & Address Card + Inquiry Form */}
          <section className="bg-slate-50 py-12 md:py-16">
            <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/90 p-7 shadow-lg ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-8"
                    style={{
                      background: `linear-gradient(155deg, rgba(255,255,255,0.92) 0%, ${tokens.primary}12 100%)`,
                    }}
                  >
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-[0.2em]"
                        style={{ color: tokens.accent }}
                      >
                        Clinic Details
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-900" style={tokens.headingStyle}>
                        Visit {business_name}
                      </h2>
                      <p className="mt-2 text-sm text-slate-600">
                        Walk-ins are welcome, and prior WhatsApp booking helps minimize waiting time.
                      </p>

                      <ul className="mt-7 space-y-5 text-sm text-slate-700">
                        {contact.address && (
                          <li className="flex items-start gap-3">
                            <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: tokens.primary }} />
                            <span>{contact.address}</span>
                          </li>
                        )}
                        <li className="flex items-start gap-3">
                          <Clock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: tokens.primary }} />
                          <span>{hours}</span>
                        </li>
                        {contact.phone && (
                          <li className="flex items-center gap-3">
                            <Phone className="h-5 w-5 shrink-0" style={{ color: tokens.primary }} />
                            <a href={`tel:${contact.phone}`} className="font-semibold text-slate-900 hover:underline">
                              {contact.phone}
                            </a>
                          </li>
                        )}
                      </ul>
                    </div>

                    <div className="mt-8 flex flex-col gap-2.5">
                      {directionsUrl && (
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white shadow hover:opacity-90 ${tokens.buttonRadius}`}
                          style={{ backgroundColor: tokens.primary }}
                        >
                          Get Directions <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <ContactMapAndForm
                    businessName={business_name}
                    contact={contact}
                    tokens={tokens}
                    services={services.map((s) => ({ name: getServiceTitle(s) }))}
                    heading="Send an Appointment Inquiry"
                    subtitle="Fill in your details and send directly via WhatsApp."
                    showMap={false}
                  />
                </div>
              </div>

              {/* Full-Width Live Google Map */}
              {mapEmbedUrl && (
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <MapPin className="h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                      <span>{contact.address || business_name}</span>
                    </div>
                    {directionsUrl && (
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
                        style={{ color: tokens.primary }}
                      >
                        Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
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
              )}
            </div>
          </section>
        </>
      )}
    </TemplateShell>
  );
}
