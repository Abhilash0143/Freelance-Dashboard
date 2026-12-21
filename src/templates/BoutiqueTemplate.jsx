import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Sparkles,
  ArrowRight,
  X,
  Gem,
  Send,
} from 'lucide-react';
import TemplateShell from './TemplateShell';
import { ContactMapAndForm } from './ContactMapAndForm';
import {
  buildDesignTokens,
  buildWhatsappUrl,
  resolveTemplatePages,
  buildPagePath,
  formatHours,
} from './templateUtils';

export default function BoutiqueTemplate({ demo, subPath = '', basePath = '' }) {
  const { business_name = 'Boutique Atelier', contact = {}, design = {}, content = {} } = demo || {};
  const tokens = buildDesignTokens(design, {
    primary: '#29201c',
    accent: '#b48a4a',
    fontHeading: 'Playfair Display',
    heroLayout: 'full-width',
  });

  const pages = resolveTemplatePages(design, 'boutique');
  const activePage = pages.includes(subPath) ? subPath : 'home';

  const waUrl = buildWhatsappUrl(
    contact.whatsapp,
    business_name,
    `Hello ${business_name}, I would love to schedule a private viewing.`
  );

  const stats = Array.isArray(content.stats) ? content.stats : [];
  const services = Array.isArray(content.services) ? content.services : [];
  const gallery = Array.isArray(content.gallery) ? content.gallery : [];
  const testimonials = Array.isArray(content.testimonials) ? content.testimonials : [];
  const hours = formatHours(content.hours || contact.hours, '');

  const aboutData =
    content.about && typeof content.about === 'object'
      ? content.about
      : {
          title: content.about_title || `The ${business_name} Story`,
          story: content.about_text || '',
          mission: '',
          highlights: [],
        };

  // Catalog items: prefer content.products, fallback cleanly to gallery / services
  const catalogItems = useMemo(() => {
    if (Array.isArray(content.products) && content.products.length > 0) {
      return content.products;
    }
    if (gallery.length > 0) {
      return gallery.map((g, idx) => ({
        id: `gal-${idx}`,
        name: g.title || `Signature Piece ${idx + 1}`,
        category: g.category || 'Collection',
        price: g.price || 'Price on Request',
        image: g.image,
        description: g.description || 'Handcrafted in small batches at our atelier. Message us on WhatsApp for customization and sizing.',
        material: g.material || '22K Hallmarked Gold',
      }));
    }
    return services.map((s, idx) => ({
      id: `srv-${idx}`,
      name: s.name,
      category: s.category || 'Signature',
      price: s.price || 'By Commission',
      image: content.hero_image,
      description: s.description,
      material: 'Artisan Crafted',
    }));
  }, [content.products, gallery, services, content.hero_image]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(catalogItems.map((p) => p.category || 'Collection')))],
    [catalogItems]
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [inquiry, setInquiry] = useState({ name: '', phone: '', message: '' });
  const [inquirySent, setInquirySent] = useState(false);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return catalogItems;
    return catalogItems.filter((p) => (p.category || 'Collection') === selectedCategory);
  }, [catalogItems, selectedCategory]);

  function handleInquirySubmit(e) {
    e.preventDefault();
    const composed = `Hello ${business_name}, I am ${inquiry.name} (${inquiry.phone}). ${inquiry.message}`;
    const targetWa = buildWhatsappUrl(contact.whatsapp, business_name, composed);
    setInquirySent(true);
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
      ctaLabel={content.hero_cta || 'Private Viewing'}
      ctaHref={waUrl || buildPagePath(basePath, 'contact')}
      waUrl={waUrl}
      waLabel="Concierge"
      logoIcon={<Gem className="h-4 w-4" />}
      theme="editorial"
      bgClass="bg-[#faf8f4] text-stone-900"
    >
      {/* ==================== HOME ==================== */}
      {activePage === 'home' && (
        <>
          {tokens.heroLayout === 'split' ? (
            <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-12">
              <div className="lg:col-span-6">
                {content.tagline && (
                  <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
                    {content.tagline}
                  </p>
                )}
                <h1 className="mt-4 text-3xl font-medium leading-[1.12] sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                  {content.hero_headline || business_name}
                </h1>
                {content.hero_subheadline && (
                  <p className="mt-5 text-base leading-relaxed text-stone-600">{content.hero_subheadline}</p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to={buildPagePath(basePath, 'catalog')}
                    className={`px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 ${tokens.buttonRadius}`}
                    style={{ backgroundColor: tokens.primary }}
                  >
                    Explore Catalog
                  </Link>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`border border-stone-300 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-stone-800 hover:bg-stone-100 ${tokens.buttonRadius}`}
                    >
                      {content.hero_cta || 'Book Viewing'}
                    </a>
                  )}
                </div>
              </div>
              <div className="lg:col-span-6">
                {content.hero_image && (
                  <img
                    src={content.hero_image}
                    alt={business_name}
                    className={`h-80 w-full object-cover shadow-md sm:h-[480px] ${tokens.imageRadius}`}
                  />
                )}
              </div>
            </section>
          ) : tokens.heroLayout === 'centered' ? (
            <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
              {content.tagline && (
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
                  <Sparkles className="h-3.5 w-3.5" />
                  {content.tagline}
                </p>
              )}
              <h1 className="mt-5 text-4xl font-medium leading-[1.1] sm:text-6xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                {content.hero_headline || business_name}
              </h1>
              {content.hero_subheadline && (
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-stone-600">{content.hero_subheadline}</p>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to={buildPagePath(basePath, 'catalog')}
                  className={`px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.primary }}
                >
                  Explore Catalog
                </Link>
              </div>
              {content.hero_image && (
                <div className={`mt-12 overflow-hidden ${tokens.imageRadius}`}>
                  <img src={content.hero_image} alt={business_name} className="h-72 w-full object-cover sm:h-[420px]" />
                </div>
              )}
            </section>
          ) : (
            <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-stone-950 text-white">
              {content.hero_image && (
                <img src={content.hero_image} alt={business_name} className="absolute inset-0 h-full w-full object-cover opacity-55" />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to top, ${tokens.primary}e0 0%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0.3) 100%)`,
                }}
              />
              <div className="relative mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
                <div className="max-w-2xl">
                  {content.tagline && (
                    <p className="text-xs font-semibold uppercase tracking-[0.26em]" style={{ color: tokens.accent }}>
                      {content.tagline}
                    </p>
                  )}
                  <h1 className="mt-4 text-4xl font-medium leading-[1.1] sm:text-6xl" style={tokens.headingStyle}>
                    {content.hero_headline || business_name}
                  </h1>
                  {content.hero_subheadline && (
                    <p className="mt-5 text-base leading-relaxed text-stone-200 sm:text-lg">{content.hero_subheadline}</p>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                      to={buildPagePath(basePath, 'catalog')}
                      className={`px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 ${tokens.buttonRadius}`}
                      style={{ backgroundColor: tokens.accent }}
                    >
                      Explore Catalog
                    </Link>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`border border-white/40 bg-white/10 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur hover:bg-white/20 ${tokens.buttonRadius}`}
                      >
                        {content.hero_cta || 'Book Private Viewing'}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Stats */}
          {tokens.show.stats && stats.length > 0 && (
            <section className="border-y border-stone-200 bg-white py-10">
              <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-3">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-2xl font-medium sm:text-3xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Featured Pieces */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <div className="mb-8 flex flex-col items-start justify-between gap-3 border-b border-stone-200 pb-5 sm:flex-row sm:items-end md:mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
                  Featured Edit
                </p>
                <h2 className="mt-2 text-3xl font-medium sm:text-4xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                  Signature Pieces
                </h2>
              </div>
              <Link
                to={buildPagePath(basePath, 'catalog')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] underline underline-offset-4 hover:opacity-75"
                style={{ color: tokens.primary }}
              >
                View Full Catalog
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
              {catalogItems.slice(0, 4).map((product, idx) => (
                <button
                  key={product.id || idx}
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="group text-left"
                >
                <div className={`aspect-[4/5] overflow-hidden bg-stone-100 ${tokens.imageRadius}`}>
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: tokens.accent }}>
                    {product.category || 'Collection'}
                  </p>
                  <p className="mt-1 text-base font-medium text-stone-900" style={tokens.headingStyle}>
                    {product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-600">{product.price}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Testimonials */}
          {tokens.show.testimonials && testimonials.length > 0 && (
            <section className="border-t border-stone-200 bg-white px-4 py-16 sm:px-6">
              <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
                {testimonials.map((t, idx) => (
                  <blockquote key={idx} className={`border border-stone-200 p-7 ${tokens.cardRadius}`}>
                    <p className="text-lg italic leading-relaxed text-stone-800" style={tokens.headingStyle}>
                      “{t.quote}”
                    </p>
                    <footer className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      {t.name} {t.role ? `· ${t.role}` : ''}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ==================== CATALOG ==================== */}
      {activePage === 'catalog' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
                Curated Collection
              </p>
              <h1 className="mt-2 text-3xl font-medium sm:text-4xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                Shop the Catalog
              </h1>
            </div>

            {/* Category Filter Pills (horizontal scroll on mobile) */}
            <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${tokens.buttonRadius} ${
                      active ? 'text-white' : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                    }`}
                    style={
                      active
                        ? { backgroundColor: tokens.primary, borderColor: tokens.primary }
                        : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {filteredProducts.map((product, idx) => {
              const orderUrl = buildWhatsappUrl(
                contact.whatsapp,
                business_name,
                `Hello ${business_name}, I am interested in ordering "${product.name}" (${product.price || 'Price on request'}).`
              );
              return (
                <div
                  key={product.id || idx}
                  className={`flex h-full flex-col overflow-hidden border border-stone-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${tokens.cardRadius}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="group relative block aspect-[4/5] w-full overflow-hidden bg-stone-100 text-left"
                  >
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-800 backdrop-blur-sm">
                      {product.category || 'Collection'}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <h2
                      className="mb-1.5 line-clamp-1 text-base font-bold"
                      style={{ ...tokens.headingStyle, color: tokens.primary }}
                    >
                      {product.name}
                    </h2>
                    {product.description && (
                      <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-stone-600">
                        {product.description}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3">
                      <span className="text-xs font-bold" style={{ color: tokens.primary }}>
                        {product.price || 'On Request'}
                      </span>
                      {orderUrl && (
                        <a
                          href={orderUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold hover:opacity-80"
                          style={{ color: tokens.accent }}
                        >
                          Order <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== ABOUT ==================== */}
      {activePage === 'about' && (
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
              Our Heritage
            </p>
            <h1 className="mt-3 text-3xl font-medium sm:text-5xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
              {aboutData.title || `The ${business_name} Story`}
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-stone-600 sm:text-lg">
              {aboutData.story || content.about_text}
            </p>
          </div>

          {aboutData.mission && (
            <div className={`mt-12 border border-stone-200 bg-white p-8 text-center ${tokens.cardRadius}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: tokens.accent }}>
                Our Philosophy
              </p>
              <p className="mx-auto mt-3 max-w-2xl text-lg italic text-stone-800" style={tokens.headingStyle}>
                “{aboutData.mission}”
              </p>
            </div>
          )}

          {Array.isArray(aboutData.highlights) && aboutData.highlights.length > 0 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {aboutData.highlights.map((item, idx) => (
                <div key={idx} className={`border border-stone-200 bg-white p-5 ${tokens.cardRadius}`}>
                  <p className="text-sm font-medium text-stone-800">{item}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== CONTACT ==================== */}
      {activePage === 'contact' && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: tokens.accent }}>
            Private Appointments
          </p>
          <h1 className="mt-2 text-3xl font-medium sm:text-4xl" style={{ ...tokens.headingStyle, color: tokens.primary }}>
            Visit the Atelier
          </h1>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className={`p-7 text-white ${tokens.cardRadius}`} style={{ backgroundColor: tokens.primary }}>
                <ul className="space-y-4 text-sm text-white/90">
                  {contact.address && (
                    <li className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                      <span>{contact.address}</span>
                    </li>
                  )}
                  {hours && (
                    <li className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                      <span>{hours}</span>
                    </li>
                  )}
                  {contact.phone && (
                    <li className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                      <a href={`tel:${contact.phone}`} className="hover:underline">{contact.phone}</a>
                    </li>
                  )}
                  {contact.email && (
                    <li className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
                      <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactMapAndForm
                businessName={business_name}
                contact={contact}
                tokens={tokens}
                services={catalogItems}
                heading="Request a Private Viewing"
                subtitle="Reserve an in-atelier appointment or ask about custom pieces."
                editorial={true}
              />
            </div>
          </div>
        </section>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className={`relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl md:grid-cols-2 ${tokens.cardRadius}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-stone-700 shadow hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-stone-100">
              {selectedProduct.image && (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="h-72 w-full object-cover md:h-full"
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: tokens.accent }}>
                  {selectedProduct.category || 'Signature Piece'}
                </p>
                <h3 className="mt-2 text-2xl font-medium" style={{ ...tokens.headingStyle, color: tokens.primary }}>
                  {selectedProduct.name}
                </h3>
                {selectedProduct.price && (
                  <p className="mt-2 text-sm font-semibold text-stone-800">{selectedProduct.price}</p>
                )}
                <p className="mt-4 text-sm leading-relaxed text-stone-600">
                  {selectedProduct.description}
                </p>
                {selectedProduct.material && (
                  <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-500">
                    Craftsmanship: <span className="font-medium text-stone-800">{selectedProduct.material}</span>
                  </p>
                )}
              </div>

              {buildWhatsappUrl(
                contact.whatsapp,
                business_name,
                `Hello ${business_name}, I would like to order "${selectedProduct.name}" (${selectedProduct.price || 'Price on request'}).`
              ) && (
                <a
                  href={buildWhatsappUrl(
                    contact.whatsapp,
                    business_name,
                    `Hello ${business_name}, I would like to order "${selectedProduct.name}" (${selectedProduct.price || 'Price on request'}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-6 flex w-full items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90 ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.primary }}
                >
                  <MessageCircle className="h-4 w-4" />
                  Order on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </TemplateShell>
  );
}
