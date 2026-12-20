import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ArrowUpRight,
  ArrowRight,
  Layers,
  Zap,
  Check,
  Send,
} from 'lucide-react';
import TemplateShell from './TemplateShell';
import { ContactMapAndForm } from './ContactMapAndForm';
import {
  buildDesignTokens,
  buildWhatsappUrl,
  resolveTemplatePages,
  buildPagePath,
} from './templateUtils';

export default function AgencyTemplate({ demo, subPath = '', basePath = '' }) {
  const { business_name = 'Digital Agency', contact = {}, design = {}, content = {} } = demo || {};
  const tokens = buildDesignTokens(design, {
    primary: '#0f172a',
    accent: '#4f46e5',
    fontHeading: 'Plus Jakarta Sans',
    heroLayout: 'centered',
  });

  const pages = resolveTemplatePages(design, 'agency');
  const activePage = pages.includes(subPath) ? subPath : 'home';

  const waUrl = buildWhatsappUrl(
    contact.whatsapp,
    business_name,
    `Hi ${business_name}, we are interested in starting a project with you.`
  );

  const stats = Array.isArray(content.stats) ? content.stats : [];
  const services = Array.isArray(content.services) ? content.services : [];
  const workItems =
    Array.isArray(content.work) && content.work.length > 0
      ? content.work
      : Array.isArray(content.gallery)
      ? content.gallery
      : [];
  const pricingPlans =
    Array.isArray(content.pricing) && content.pricing.length > 0
      ? content.pricing
      : [
          {
            name: 'Launch',
            price: '₹45,000',
            description: 'Ideal for startups needing a sharp marketing site quickly.',
            features: ['Custom responsive UI', 'Up to 5 pages', 'SEO & analytics setup', '2-week delivery'],
          },
          {
            name: 'Growth',
            price: '₹95,000',
            popular: true,
            description: 'Full brand + multi-page React site built to convert.',
            features: ['Brand identity refresh', 'Up to 10 pages + CMS', 'Performance tuning', '30-day launch support'],
          },
          {
            name: 'Product Sprint',
            price: 'Custom',
            description: 'Dedicated senior designer & engineer for SaaS apps.',
            features: ['Design system & Figma', 'Frontend engineering', 'Weekly sprint demos', 'Slack/WhatsApp access'],
          },
        ];
  const testimonials = Array.isArray(content.testimonials) ? content.testimonials : [];

  const [contactForm, setContactForm] = useState({ name: '', email: '', brief: '' });
  const [sent, setSent] = useState(false);

  function handleContactSubmit(e) {
    e.preventDefault();
    const composed = `Hi ${business_name}, I'm ${contactForm.name} (${contactForm.email}). Project brief: ${contactForm.brief}`;
    const targetWa = buildWhatsappUrl(contact.whatsapp, business_name, composed);
    setSent(true);
    if (targetWa) {
      window.open(targetWa, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <TemplateShell
      businessName={business_name}
      tagline={content.tagline}
      contact={contact}
      content={content}
      tokens={tokens}
      pages={pages}
      activePage={activePage}
      basePath={basePath}
      ctaLabel={content.hero_cta || 'Start a Project'}
      ctaHref={buildPagePath(basePath, 'contact')}
      waUrl={waUrl}
      waLabel="Let's Talk"
      logoIcon={<Zap className="h-4 w-4" />}
      bgClass="bg-white text-slate-900"
    >
      {/* ==================== HOME ==================== */}
      {activePage === 'home' && (
        <>
          {tokens.heroLayout === 'split' ? (
            <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-22 lg:grid-cols-12">
              <div className="lg:col-span-6">
                {content.tagline && (
                  <span
                    className={`inline-flex items-center px-3 py-1 text-xs font-semibold ${tokens.badgeRadius}`}
                    style={{ backgroundColor: `${tokens.accent}14`, color: tokens.accent }}
                  >
                    {content.tagline}
                  </span>
                )}
                <h1 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                  {content.hero_headline || business_name}
                </h1>
                {content.hero_subheadline && (
                  <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{content.hero_subheadline}</p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to={buildPagePath(basePath, 'contact')}
                    className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 ${tokens.buttonRadius}`}
                    style={{ backgroundColor: tokens.accent }}
                  >
                    {content.hero_cta || 'Start a Project'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={buildPagePath(basePath, 'work')}
                    className={`inline-flex items-center gap-2 border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 ${tokens.buttonRadius}`}
                  >
                    {content.secondary_cta || 'See Our Work'}
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                {content.hero_image && (
                  <img src={content.hero_image} alt={business_name} className={`h-72 w-full object-cover shadow-xl sm:h-[420px] ${tokens.imageRadius}`} />
                )}
              </div>
            </section>
          ) : tokens.heroLayout === 'full-width' ? (
            <section className="relative overflow-hidden text-white" style={{ backgroundColor: tokens.primary }}>
              {content.hero_image && (
                <img src={content.hero_image} alt={business_name} className="absolute inset-0 h-full w-full object-cover opacity-25" />
              )}
              <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
                <div className="max-w-3xl">
                  {content.tagline && (
                    <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold text-white ${tokens.badgeRadius}`} style={{ backgroundColor: tokens.accent }}>
                      {content.tagline}
                    </span>
                  )}
                  <h1 className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl" style={tokens.headingStyle}>
                    {content.hero_headline || business_name}
                  </h1>
                  {content.hero_subheadline && (
                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{content.hero_subheadline}</p>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      to={buildPagePath(basePath, 'contact')}
                      className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.accent }}
                    >
                      {content.hero_cta || 'Start a Project'}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={buildPagePath(basePath, 'work')}
                      className={`inline-flex items-center gap-2 border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 ${tokens.buttonRadius}`}
                    >
                      See Our Work
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
              <div className="mx-auto max-w-5xl text-center">
                {content.tagline && (
                  <span
                    className={`inline-flex items-center border px-3.5 py-1 text-xs font-semibold ${tokens.badgeRadius}`}
                    style={{ borderColor: `${tokens.accent}40`, backgroundColor: `${tokens.accent}0f`, color: tokens.accent }}
                  >
                    {content.tagline}
                  </span>
                )}
                <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-6xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                  {content.hero_headline || business_name}
                </h1>
                {content.hero_subheadline && (
                  <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">{content.hero_subheadline}</p>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link
                    to={buildPagePath(basePath, 'contact')}
                    className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90 ${tokens.buttonRadius}`}
                    style={{ backgroundColor: tokens.accent }}
                  >
                    {content.hero_cta || 'Start a Project'}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={buildPagePath(basePath, 'work')}
                    className={`inline-flex items-center gap-2 border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 ${tokens.buttonRadius}`}
                  >
                    {content.secondary_cta || 'See Our Work'}
                  </Link>
                </div>
                {content.hero_image && (
                  <div className={`mt-12 overflow-hidden border border-slate-200 shadow-2xl ${tokens.imageRadius}`}>
                    <img src={content.hero_image} alt={business_name} className="h-64 w-full object-cover sm:h-[400px]" />
                  </div>
                )}
              </div>
            </section>
          )}

          {tokens.show.stats && stats.length > 0 && (
            <section className="border-y border-slate-200 bg-slate-50 py-10">
              <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-3">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Services Preview */}
          {services.length > 0 && (
            <section className="bg-slate-50 py-12 md:py-16">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end md:mb-10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: tokens.accent }}>
                    Capabilities
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-tight" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                    What We Build
                  </h2>
                </div>
                <Link
                  to={buildPagePath(basePath, 'services')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: tokens.accent }}
                >
                  All Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {services.slice(0, 4).map((s, idx) => (
                  <div key={idx} className={`flex h-full flex-col border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${tokens.cardRadius}`}>
                    <h3 className="mb-1.5 line-clamp-1 text-base font-bold text-slate-900">{s.name}</h3>
                    <p className="line-clamp-2 text-sm text-slate-600">{s.description}</p>
                  </div>
                ))}
              </div>
              </div>
            </section>
          )}

          {/* Work Preview */}
          {workItems.length > 0 && (
            <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-20">
              <div className="mx-auto max-w-6xl">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <h2 className="text-3xl font-bold tracking-tight" style={tokens.headingStyle}>
                    Selected Launches
                  </h2>
                  <Link
                    to={buildPagePath(basePath, 'work')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white"
                  >
                    View Portfolio
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-9 grid gap-6 md:grid-cols-3">
                  {workItems.slice(0, 3).map((item, idx) => (
                    <div key={idx} className={`overflow-hidden border border-white/10 bg-white/5 ${tokens.cardRadius}`}>
                      {item.image && (
                        <img src={item.image} alt={item.title} className="h-48 w-full object-cover" />
                      )}
                      <div className="p-4">
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        {item.category && <p className="mt-1 text-xs text-slate-400">{item.category}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {testimonials.length > 0 && (
            <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
              <div className="grid gap-5 md:grid-cols-2">
                {testimonials.map((t, idx) => (
                  <blockquote key={idx} className={`border border-slate-200 bg-slate-50 p-6 ${tokens.cardRadius}`}>
                    <p className="text-base font-medium leading-relaxed text-slate-800">“{t.quote}”</p>
                    <footer className="mt-3 text-xs font-semibold text-slate-500">
                      {t.name} {t.role ? `— ${t.role}` : ''}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ==================== SERVICES ==================== */}
      {activePage === 'services' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: tokens.accent }}>
            Capabilities
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
            {content.services_title || 'Services Built for Growth'}
          </h1>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {services.map((service, idx) => (
              <div key={idx} className={`border border-slate-200 bg-white p-7 shadow-sm ${tokens.cardRadius}`}>
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center ${tokens.buttonRadius}`}
                    style={{ backgroundColor: `${tokens.accent}14`, color: tokens.accent }}
                  >
                    <Layers className="h-5 w-5" />
                  </div>
                  {service.tag && (
                    <span className={`bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600 ${tokens.badgeRadius}`}>
                      {service.tag}
                    </span>
                  )}
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">{service.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link
              to={buildPagePath(basePath, 'pricing')}
              className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 ${tokens.buttonRadius}`}
              style={{ backgroundColor: tokens.primary }}
            >
              View Pricing Plans
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* ==================== WORK / PORTFOLIO ==================== */}
      {activePage === 'work' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: tokens.accent }}>
            Portfolio
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
            Selected Work
          </h1>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {workItems.map((item, idx) => (
                <article key={idx} className={`group flex h-full flex-col overflow-hidden border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${tokens.cardRadius}`}>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </div>
                  {item.category && (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider" style={{ color: tokens.accent }}>
                      {item.category}
                    </p>
                  )}
                  {item.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.summary}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ==================== PRICING ==================== */}
      {activePage === 'pricing' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: tokens.accent }}>
              Transparent Plans
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
              Simple, Fixed-Scope Pricing
            </h1>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {pricingPlans.map((plan, idx) => {
              const planWa = buildWhatsappUrl(
                contact.whatsapp,
                business_name,
                `Hi ${business_name}, I would like to discuss the "${plan.name}" plan (${plan.price}).`
              );
              return (
                <div
                  key={idx}
                  className={`flex h-full flex-col border p-7 transition hover:shadow-lg ${tokens.cardRadius} ${
                    plan.popular
                      ? 'border-2 shadow-xl'
                      : 'border-slate-200 bg-white shadow-sm'
                  }`}
                  style={plan.popular ? { borderColor: tokens.accent } : undefined}
                >
                  {plan.popular && (
                    <span
                      className={`mb-4 w-fit px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${tokens.badgeRadius}`}
                      style={{ backgroundColor: tokens.accent }}
                    >
                      Most Popular
                    </span>
                  )}
                  <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                  <p className="mt-2 text-3xl font-extrabold tracking-tight" style={{ color: tokens.primary }}>
                    {plan.price}
                  </p>
                  {plan.description && (
                    <p className="mt-2 text-sm text-slate-600">{plan.description}</p>
                  )}
                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
                    {(Array.isArray(plan.features) ? plan.features : []).map((f, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  {planWa ? (
                    <a
                      href={planWa}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-7 flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white hover:opacity-90 ${tokens.buttonRadius}`}
                      style={{ backgroundColor: plan.popular ? tokens.accent : tokens.primary }}
                    >
                      Get Started
                    </a>
                  ) : (
                    <Link
                      to={buildPagePath(basePath, 'contact')}
                      className={`mt-7 flex w-full items-center justify-center px-5 py-3 text-sm font-semibold text-white hover:opacity-90 ${tokens.buttonRadius}`}
                      style={{ backgroundColor: plan.popular ? tokens.accent : tokens.primary }}
                    >
                      Get Started
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== CONTACT ==================== */}
      {activePage === 'contact' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: tokens.accent }}>
                Start a Conversation
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                Tell us about your launch
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Share your goals and timeline. We reply within one business day.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {contact.phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4" style={{ color: tokens.accent }} />
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </li>
                )}
                {contact.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4" style={{ color: tokens.accent }} />
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                {contact.address && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                    <span>{contact.address}</span>
                  </li>
                )}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <ContactMapAndForm
                businessName={business_name}
                contact={contact}
                tokens={tokens}
                services={services}
                heading="Send a Project Brief"
                subtitle="Tell us about your timeline and goals for a quick reply."
              />
            </div>
          </div>
        </section>
      )}
    </TemplateShell>
  );
}
