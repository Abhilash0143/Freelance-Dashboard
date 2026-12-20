import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  X,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  Star,
  Instagram,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { PAGE_LABELS, buildPagePath, formatHours } from './templateUtils';

export default function TemplateShell({
  businessName,
  tagline,
  contact = {},
  content = {},
  tokens,
  pages = ['home'],
  activePage = 'home',
  basePath = '',
  ctaLabel = 'Get in Touch',
  ctaHref,
  waUrl,
  waLabel = 'Chat with us',
  logoIcon,
  theme = 'light',
  bgClass = 'bg-slate-50 text-slate-900',
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isEditorial = theme === 'editorial';
  const resolvedCtaHref = ctaHref || waUrl || buildPagePath(basePath, 'contact');
  const isExternalCta =
    /^https?:\/\//i.test(resolvedCtaHref) || /^tel:|^mailto:/i.test(resolvedCtaHref);

  const initials = String(businessName || 'B')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

  // Top 4 services or products for Footer column 3
  const footerOfferings = Array.isArray(content.services) && content.services.length > 0
    ? content.services.slice(0, 4).map((s) => ({
        label: s.name,
        to: buildPagePath(basePath, pages.includes('services') ? 'services' : pages.includes('catalog') ? 'catalog' : 'home'),
      }))
    : Array.isArray(content.products) && content.products.length > 0
    ? content.products.slice(0, 4).map((p) => ({
        label: p.name,
        to: buildPagePath(basePath, pages.includes('catalog') ? 'catalog' : 'home'),
      }))
    : [];

  const rating = content.rating || '4.9';
  const reviewCount = content.review_count || '120+';
  const hours = formatHours(content.hours || contact.hours, 'Mon–Sat: 9:30 AM – 7:30 PM');
  const socials = contact.socials || content.socials || {};

  return (
    <div className={`flex min-h-screen flex-col overflow-x-hidden ${bgClass}`}>
      {/* Sticky Production Navbar */}
      <header
        className={`sticky top-0 z-30 transition-all duration-200 ${
          scrolled
            ? isEditorial
              ? 'border-b border-stone-200 bg-[#faf8f4]/95 shadow-sm backdrop-blur-md'
              : 'border-b border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-md'
            : isEditorial
            ? 'border-b border-stone-200/60 bg-[#faf8f4]/85 backdrop-blur'
            : 'border-b border-slate-200/50 bg-white/90 backdrop-blur'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Left: Logo / Monogram + Business Name */}
          <Link
            to={buildPagePath(basePath, 'home')}
            className="flex min-w-0 items-center gap-2.5"
          >
            {content.logo_url ? (
              <img
                src={content.logo_url}
                alt={businessName}
                className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-sm"
              />
            ) : (
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center text-xs font-bold tracking-wider text-white shadow-sm ${tokens.buttonRadius}`}
                style={{ backgroundColor: tokens.primary }}
              >
                {logoIcon || initials}
              </div>
            )}
            <div className="min-w-0">
              <p
                className={`truncate text-base font-bold leading-tight sm:text-lg ${
                  isEditorial ? 'tracking-wide' : 'tracking-tight'
                }`}
                style={{ ...tokens.headingStyle, color: tokens.primary }}
              >
                {businessName}
              </p>
              {tagline && !isEditorial && (
                <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                  {tagline}
                </p>
              )}
            </div>
          </Link>

          {/* Center: Navigation Links with pill-style active indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {pages.map((page) => {
              const isActive = activePage === page;
              const label = PAGE_LABELS[page] || page;
              return (
                <Link
                  key={page}
                  to={buildPagePath(basePath, page)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 lg:text-sm ${
                    isEditorial ? 'uppercase tracking-[0.12em] text-[11px]' : ''
                  } ${
                    isActive
                      ? 'shadow-xs'
                      : isEditorial
                      ? 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  style={
                    isActive
                      ? {
                          color: tokens.primary,
                          backgroundColor: `${tokens.accent}20`,
                        }
                      : undefined
                  }
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Primary Action Button + Mobile Hamburger */}
          <div className="flex items-center gap-2">
            {isExternalCta ? (
              <a
                href={resolvedCtaHref}
                target={resolvedCtaHref.startsWith('http') ? '_blank' : undefined}
                rel={resolvedCtaHref.startsWith('http') ? 'noreferrer' : undefined}
                className={`hidden items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow sm:inline-flex sm:text-sm ${
                  isEditorial ? 'uppercase tracking-[0.12em] text-[11px]' : ''
                } ${tokens.buttonRadius}`}
                style={{ backgroundColor: tokens.accent }}
              >
                {ctaLabel}
              </a>
            ) : (
              <Link
                to={resolvedCtaHref}
                className={`hidden items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow sm:inline-flex sm:text-sm ${
                  isEditorial ? 'uppercase tracking-[0.12em] text-[11px]' : ''
                } ${tokens.buttonRadius}`}
                style={{ backgroundColor: tokens.accent }}
              >
                {ctaLabel}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`inline-flex items-center justify-center rounded-lg border p-2 md:hidden ${
                isEditorial
                  ? 'border-stone-300 text-stone-800 hover:bg-stone-100'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer + Backdrop */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div
            className={`relative border-b shadow-xl ${
              isEditorial
                ? 'border-stone-200 bg-[#faf8f4]'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3.5">
              <span
                className="text-base font-bold"
                style={{ ...tokens.headingStyle, color: tokens.primary }}
              >
                {businessName}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4">
              {pages.map((page) => {
                const isActive = activePage === page;
                const label = PAGE_LABELS[page] || page;
                return (
                  <Link
                    key={page}
                    to={buildPagePath(basePath, page)}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isActive ? 'text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    style={isActive ? { backgroundColor: tokens.primary } : undefined}
                  >
                    {label}
                  </Link>
                );
              })}
              {isExternalCta ? (
                <a
                  href={resolvedCtaHref}
                  target={resolvedCtaHref.startsWith('http') ? '_blank' : undefined}
                  rel={resolvedCtaHref.startsWith('http') ? 'noreferrer' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`mt-3 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.accent }}
                >
                  {ctaLabel}
                </a>
              ) : (
                <Link
                  to={resolvedCtaHref}
                  onClick={() => setMenuOpen(false)}
                  className={`mt-3 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.accent }}
                >
                  {ctaLabel}
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Complete 4-Column Footer */}
      <footer
        className={`border-t px-4 pb-8 pt-14 sm:px-6 ${
          isEditorial
            ? 'border-stone-800 bg-stone-950 text-stone-300'
            : 'border-slate-800 bg-slate-950 text-slate-300'
        }`}
      >
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* 1. Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              {content.logo_url ? (
                <img
                  src={content.logo_url}
                  alt={businessName}
                  className="h-9 w-9 rounded-lg object-cover"
                />
              ) : (
                <div
                  className={`flex h-9 w-9 items-center justify-center text-xs font-bold text-white ${tokens.buttonRadius}`}
                  style={{ backgroundColor: tokens.accent }}
                >
                  {logoIcon || initials}
                </div>
              )}
              <p className="text-lg font-semibold text-white" style={tokens.headingStyle}>
                {businessName}
              </p>
            </div>
            {tagline && (
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
                {tagline}
              </p>
            )}
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold">{rating}</span>
              <span className="text-slate-400">· {reviewCount} reviews</span>
            </div>

            {(socials.instagram || socials.website) && (
              <div className="mt-4 flex items-center gap-2">
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-white/25 hover:text-white"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {socials.website && (
                  <a
                    href={socials.website}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Website"
                    className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-white/25 hover:text-white"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* 2. Quick Links */}
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {pages.map((page) => (
                <li key={page}>
                  <Link
                    to={buildPagePath(basePath, page)}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    {PAGE_LABELS[page] || page}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Services / Categories */}
          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              {pages.includes('catalog') ? 'Collections' : 'Services'}
            </p>
            <ul className="mt-4 space-y-2.5 text-xs">
              {footerOfferings.length > 0 ? (
                footerOfferings.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.to}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-slate-500">Custom services &amp; inquiries</li>
              )}
            </ul>
          </div>

          {/* 4. Contact & Hours */}
          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-white">
              Contact &amp; Hours
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              {contact.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0" style={{ color: tokens.accent }} />
                  <a href={`tel:${contact.phone}`} className="hover:text-white">
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact.email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0" style={{ color: tokens.accent }} />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: tokens.accent }} />
                  <span>{contact.address}</span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: tokens.accent }} />
                <span>{hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 {businessName}. All rights reserved.</p>
          <a
            href="https://abhiview.in"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
          >
            Preview built by <span className="font-semibold text-white">AbhiView</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp Widget with subtle pulse ring & desktop tooltip */}
      {waUrl && (
        <div className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
          <span className="pointer-events-none hidden translate-x-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block">
            {waLabel}
          </span>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-105"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-25" />
            <MessageCircle className="relative h-6 w-6" />
          </a>
        </div>
      )}
    </div>
  );
}
