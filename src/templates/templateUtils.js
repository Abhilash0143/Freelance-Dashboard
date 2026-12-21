export const DEFAULT_PAGES_BY_CATEGORY = {
  clinic: ['home', 'about', 'services', 'faq', 'contact'],
  boutique: ['home', 'catalog', 'about', 'contact'],
  agency: ['home', 'services', 'work', 'about', 'contact'],
};

export const PAGE_LABELS = {
  home: 'Home',
  about: 'About',
  services: 'Services',
  faq: 'FAQ',
  contact: 'Contact',
  catalog: 'Catalog',
  work: 'Work',
  pricing: 'Pricing',
};

export function resolveTemplatePages(design = {}, category = 'clinic') {
  const fallback = DEFAULT_PAGES_BY_CATEGORY[category] || DEFAULT_PAGES_BY_CATEGORY.clinic;
  if (!Array.isArray(design.pages) || design.pages.length === 0) {
    return fallback;
  }
  const normalized = design.pages
    .map((p) => String(p || '').trim().toLowerCase())
    .filter(Boolean);
  if (normalized.length === 0) return fallback;
  if (!normalized.includes('home')) normalized.unshift('home');
  return Array.from(new Set(normalized));
}

export function buildPagePath(basePath, page) {
  const cleanBase = (basePath || '').replace(/\/+$/, '');
  if (!page || page === 'home') return cleanBase || '/';
  return `${cleanBase}/${page}`;
}

export function buildDesignTokens(design = {}, defaults = {}) {
  const primary = design.primary_color || defaults.primary || '#0f5c52';
  const accent = design.accent_color || defaults.accent || '#d97706';
  const fontHeading = design.font_heading || defaults.fontHeading || 'Inter';
  const heroLayout = design.hero_layout || defaults.heroLayout || 'split';
  const cardStyle = design.card_style === 'sharp' ? 'sharp' : 'rounded';
  const show = {
    stats: true,
    services: true,
    about: true,
    testimonials: true,
    gallery: true,
    map: true,
    cta: true,
    faq: true,
    ...(design.show_sections || {}),
  };

  return {
    primary,
    accent,
    fontHeading,
    headingStyle: {
      fontFamily: `'${fontHeading}', Georgia, serif`,
    },
    heroLayout,
    cardStyle,
    cardRadius: cardStyle === 'sharp' ? 'rounded-none' : 'rounded-2xl',
    buttonRadius: cardStyle === 'sharp' ? 'rounded-none' : 'rounded-full',
    badgeRadius: cardStyle === 'sharp' ? 'rounded-none' : 'rounded-full',
    imageRadius: cardStyle === 'sharp' ? 'rounded-none' : 'rounded-2xl',
    show,
  };
}

export function buildWhatsappUrl(whatsapp, businessName, message) {
  const digits = String(whatsapp || '').replace(/\D/g, '');
  if (!digits) return null;
  const text =
    message || `Hello ${businessName || ''}, I would like to inquire about your services.`.trim();
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function resolveMapEmbedUrl(contact = {}) {
  if (contact.maps_embed_url && String(contact.maps_embed_url).trim()) {
    return String(contact.maps_embed_url).trim();
  }
  if (contact.address && String(contact.address).trim()) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      contact.address.trim()
    )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }
  return null;
}

export function resolveDirectionsUrl(contact = {}, businessName = '') {
  if (contact.maps_directions_url && String(contact.maps_directions_url).trim()) {
    return String(contact.maps_directions_url).trim();
  }
  const query = [businessName, contact.address].filter(Boolean).join(', ').trim();
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function resolveImageSrc(item, fallback = '') {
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

export function isValidLogoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) return false;
  return true;
}

export function injectGoogleFont(fontName) {
  if (!fontName || typeof document === 'undefined') return;
  const clean = String(fontName).trim();
  if (!clean) return;
  const id = `dynamic-gfont-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (document.getElementById(id)) return;
  const encoded = encodeURIComponent(clean).replace(/%20/g, '+');
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

export function formatHours(value, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value.trim() || fallback;
  if (Array.isArray(value)) {
    const parts = value
      .map((item) => formatHours(item, ''))
      .filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : fallback;
  }
  if (typeof value === 'object') {
    const label = value.days || value.day || value.label || '';
    const time = value.time || value.hours || value.value || '';
    const combined = [label, time].filter(Boolean).join(': ');
    if (combined) return combined;
    const vals = Object.values(value)
      .filter((v) => typeof v === 'string' || typeof v === 'number')
      .map(String);
    return vals.length > 0 ? vals.join(' ') : fallback;
  }
  return String(value);
}
