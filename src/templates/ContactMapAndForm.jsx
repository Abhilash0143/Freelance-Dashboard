import { useState } from 'react';
import {
  MapPin,
  ExternalLink,
  MessageCircle,
  Send,
  CheckCircle2,
} from 'lucide-react';
import {
  buildWhatsappUrl,
  resolveMapEmbedUrl,
  resolveDirectionsUrl,
} from './templateUtils';

export function ContactMapAndForm({
  businessName,
  contact = {},
  tokens,
  services = [],
  heading = 'Send an Inquiry',
  subtitle = 'Share your details below and we will get back to you promptly.',
  editorial = false,
  showMap = true,
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: '',
    message: '',
  });
  const [submittedUrl, setSubmittedUrl] = useState(null);

  const mapEmbedUrl = resolveMapEmbedUrl(contact);
  const directionsUrl = resolveDirectionsUrl(contact, businessName);

  function handleSubmit(e) {
    e.preventDefault();
    const parts = [
      `Hello ${businessName},`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      form.service ? `Service Needed: ${form.service}` : '',
      form.message ? `Message: ${form.message}` : '',
    ].filter(Boolean);

    const waTarget = buildWhatsappUrl(contact.whatsapp, businessName, parts.join('\n'));
    setSubmittedUrl(waTarget || '#');
  }

  const inputCls = editorial
    ? 'w-full rounded-none border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-stone-900'
    : 'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900';

  return (
    <div className="space-y-10">
      <div className={`border p-6 shadow-sm sm:p-8 ${editorial ? 'border-stone-200 bg-white' : 'border-slate-200 bg-white'} ${tokens.cardRadius}`}>
        <h2
          className="text-xl font-semibold text-slate-900 sm:text-2xl"
          style={{ ...tokens.headingStyle, color: tokens.primary }}
        >
          {heading}
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">{subtitle}</p>

        {submittedUrl ? (
          <div className={`mt-6 border border-emerald-200 bg-emerald-50 p-6 ${tokens.cardRadius}`}>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  Inquiry received!
                </p>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                  Thank you, {form.name}. For the fastest response, send this pre-filled message directly to our team on WhatsApp.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {submittedUrl !== '#' && (
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 ${tokens.buttonRadius}`}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send Inquiry on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedUrl(null);
                      setForm({ name: '', phone: '', service: '', message: '' });
                    }}
                    className={`border border-emerald-300 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 ${tokens.buttonRadius}`}
                  >
                    Send Another
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98000 00000"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Service Needed
              </label>
              {services.length > 0 ? (
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className={inputCls}
                >
                  <option value="">Select a service / inquiry type…</option>
                  {services.map((s, idx) => (
                    <option key={idx} value={s.name || s}>
                      {s.name || s}
                    </option>
                  ))}
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  placeholder="What can we help you with?"
                  className={inputCls}
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share your preferred timing, questions, or project details…"
                className={`${inputCls} resize-none`}
              />
            </div>

            <button
              type="submit"
              className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 ${tokens.buttonRadius}`}
              style={{ backgroundColor: tokens.accent }}
            >
              <Send className="h-4 w-4" />
              Submit Inquiry
            </button>
          </form>
        )}
      </div>

      {/* Live Working Google Maps Embed + Get Directions */}
      {showMap && mapEmbedUrl && (
        <div className={`overflow-hidden border border-slate-200 bg-white shadow-sm ${tokens.cardRadius}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 sm:text-sm">
              <MapPin className="h-4 w-4 shrink-0" style={{ color: tokens.accent }} />
              <span className="truncate">{contact.address || businessName}</span>
            </div>
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 ${tokens.buttonRadius}`}
              >
                Get Directions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <iframe
            title={`${businessName} Location Map`}
            src={mapEmbedUrl}
            className="h-80 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  );
}
