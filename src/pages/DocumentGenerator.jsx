import { useEffect, useState, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Save,
  Plus,
  Trash2,
  Check,
  Loader2,
  FileText,
  Sparkles,
  User,
} from 'lucide-react';
import {
  fetchDemoById,
  fetchAllDocuments,
  fetchDocumentById,
  createDocument,
  computeNextDocNumber,
} from '../lib/supabase';

const SCOPE_OPTIONS = [
  'Responsive UI',
  'Cloudflare DNS Setup',
  'Email Forwarding',
  'Basic SEO',
  'WhatsApp Integration',
  'Custom Domain Routing',
];

const PAYMENT_SPLITS = [
  '50% Advance / 50% On Delivery',
  '100% Upfront',
];

const TIMELINES = ['7 Days', '14 Days', '21 Days'];

const MY_DETAILS_STORAGE_KEY = 'abhiview_my_details_v1';

const DEFAULT_MY_DETAILS = {
  name: 'Abhilash S',
  brand: 'Abhiview Web Studio',
  location: 'Bengaluru, Karnataka, India',
  email: 'abhilash@abhiview.in',
  phone: '+91 98000 00000',
  payment_info: 'UPI: abhilash@okaxis | Bank: HDFC Bank, Indiranagar (A/C ending 4821, IFSC: HDFC0000123)',
  gstin: '',
};

function loadMyDetails() {
  try {
    const raw = window.localStorage.getItem(MY_DETAILS_STORAGE_KEY);
    if (!raw) return DEFAULT_MY_DETAILS;
    return { ...DEFAULT_MY_DETAILS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_MY_DETAILS;
  }
}

function formatMoney(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'USD' ? 2 : 0,
    }).format(num);
  } catch {
    return `${currency === 'USD' ? '$' : '₹'}${num.toLocaleString()}`;
  }
}

function defaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
}

export default function DocumentGenerator({ isLocalPreview }) {
  const { demoId } = useParams();
  const [searchParams] = useSearchParams();
  const docIdParam = searchParams.get('docId');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Document meta
  const [docType, setDocType] = useState('invoice');
  const [docNumber, setDocNumber] = useState(`ABV-${new Date().getFullYear()}-001`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [linkedDemoId, setLinkedDemoId] = useState(demoId || null);

  // My Details (localStorage)
  const [myDetails, setMyDetails] = useState(loadMyDetails);
  const [showMyDetailsEditor, setShowMyDetailsEditor] = useState(false);

  // Client Details
  const [client, setClient] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    gstin: '',
  });

  // Project Details
  const [projectName, setProjectName] = useState('Custom Website Design & Deployment');
  const [selectedScope, setSelectedScope] = useState([
    'Responsive UI',
    'Cloudflare DNS Setup',
    'Basic SEO',
    'WhatsApp Integration',
  ]);
  const [lineItems, setLineItems] = useState([
    { description: 'Custom responsive website design & development', amount: 18000 },
    { description: 'Cloudflare Pages deployment, DNS & SSL setup', amount: 4000 },
  ]);
  const [paymentSplit, setPaymentSplit] = useState(PAYMENT_SPLITS[0]);
  const [timeline, setTimeline] = useState('14 Days');
  const [notes, setNotes] = useState('Thank you for your business. Please share transaction reference once paid.');

  // Pricing
  const [currency, setCurrency] = useState('INR');
  const [baseAmountOverride, setBaseAmountOverride] = useState(null);
  const [gstEnabled, setGstEnabled] = useState(false);

  // Save My Details automatically
  useEffect(() => {
    try {
      window.localStorage.setItem(MY_DETAILS_STORAGE_KEY, JSON.stringify(myDetails));
    } catch {
      // Ignore storage errors
    }
  }, [myDetails]);

  useEffect(() => {
    let active = true;
    async function init() {
      setLoading(true);
      try {
        const docs = await fetchAllDocuments();
        const nextNumber = computeNextDocNumber(docs);

        if (docIdParam) {
          const existing = await fetchDocumentById(docIdParam);
          if (existing && active) {
            setDocType(existing.doc_type || 'invoice');
            setDocNumber(existing.doc_number || nextNumber);
            setLinkedDemoId(existing.demo_id || null);
            setClient({
              name: existing.client_details?.name || '',
              address: existing.client_details?.address || '',
              phone: existing.client_details?.phone || '',
              email: existing.client_details?.email || '',
              gstin: existing.client_details?.gstin || '',
            });
            setProjectName(existing.project_details?.project_name || 'Custom Website Design & Deployment');
            setSelectedScope(
              Array.isArray(existing.project_details?.scope)
                ? existing.project_details.scope
                : []
            );
            setLineItems(
              Array.isArray(existing.project_details?.line_items) &&
                existing.project_details.line_items.length > 0
                ? existing.project_details.line_items
                : [{ description: 'Website design & development', amount: existing.pricing?.base_amount || 0 }]
            );
            setTimeline(existing.project_details?.delivery_timeline || '14 Days');
            setDueDate(existing.project_details?.due_date || defaultDueDate());
            setPaymentSplit(existing.project_details?.payment_split || PAYMENT_SPLITS[0]);
            if (existing.project_details?.notes) setNotes(existing.project_details.notes);
            setCurrency(existing.pricing?.currency || 'INR');
            setGstEnabled(Boolean(existing.pricing?.gst_enabled));
            setBaseAmountOverride(null);
            setLoading(false);
            return;
          }
        }

        if (active) setDocNumber(nextNumber);

        if (demoId) {
          const demo = await fetchDemoById(demoId);
          if (demo && active) {
            setLinkedDemoId(demo.id);
            setClient({
              name: demo.business_name || '',
              address: demo.contact?.address || '',
              phone: demo.contact?.phone || '',
              email: demo.contact?.email || '',
              gstin: demo.contact?.gstin || '',
            });
            setProjectName(`${demo.business_name} — Website & Launch`);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [demoId, docIdParam]);

  useEffect(() => {
    const label =
      docType === 'contract'
        ? 'Service Agreement'
        : docType === 'terms'
        ? 'Terms & Conditions'
        : 'Invoice';
    document.title = `${docNumber} — ${label}`;
  }, [docNumber, docType]);

  const itemsTotal = useMemo(
    () => lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [lineItems]
  );

  const baseAmount = baseAmountOverride !== null ? Number(baseAmountOverride) || 0 : itemsTotal;
  const gstAmount = gstEnabled ? Math.round(baseAmount * 0.18 * 100) / 100 : 0;
  const totalAmount = baseAmount + gstAmount;
  const advanceAmount =
    paymentSplit === '100% Upfront' ? totalAmount : Math.round((totalAmount / 2) * 100) / 100;
  const balanceAmount = totalAmount - advanceAmount;

  function toggleScope(item) {
    setSelectedScope((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  }

  function updateLineItem(idx, field, value) {
    setBaseAmountOverride(null);
    setLineItems((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, [field]: field === 'amount' ? value : value }
          : item
      )
    );
  }

  function addLineItem() {
    setBaseAmountOverride(null);
    setLineItems((prev) => [...prev, { description: '', amount: 0 }]);
  }

  function removeLineItem(idx) {
    setBaseAmountOverride(null);
    setLineItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    setSaving(true);
    setSavedNotice('');
    try {
      const payload = {
        demo_id: linkedDemoId || null,
        doc_type: docType,
        doc_number: docNumber.trim() || `ABV-${new Date().getFullYear()}-001`,
        client_details: client,
        project_details: {
          project_name: projectName,
          scope: selectedScope,
          line_items: lineItems,
          delivery_timeline: timeline,
          due_date: dueDate,
          payment_split: paymentSplit,
          notes,
        },
        pricing: {
          currency,
          base_amount: baseAmount,
          gst_enabled: gstEnabled,
          gst_amount: gstAmount,
          total_amount: totalAmount,
        },
      };
      await createDocument(payload);
      setSavedNotice('Saved to History');
      window.setTimeout(() => setSavedNotice(''), 3000);
    } catch (err) {
      setSavedNotice(err?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  const clientDisplayName = client.name.trim() || '[Client Business Name]';
  const scopeSentence =
    selectedScope.length > 0
      ? selectedScope.join(', ')
      : 'Custom web design & deployment services';

  const docTitle =
    docType === 'contract'
      ? 'SERVICE AGREEMENT'
      : docType === 'terms'
      ? 'TERMS & CONDITIONS'
      : 'INVOICE';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading document builder…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top Action Bar (hidden on print) */}
      <header className="app-header no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                  1-Click Document Generator
                </h1>
                {isLocalPreview && (
                  <span className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 sm:inline-flex">
                    <Sparkles className="h-3 w-3" />
                    Local
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {docNumber} · Live A4 Print Preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
                <Check className="h-3.5 w-3.5" />
                {savedNotice}
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save to History</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              <span>Export / Print PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Split Screen Layout */}
      <div className="print-reset mx-auto grid max-w-[1600px] gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* LEFT COLUMN: FORM (hidden during print) */}
        <section className="no-print space-y-5 lg:col-span-5 xl:col-span-4">
          {/* Document Type Toggle */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Document Type
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
              {[
                { key: 'invoice', label: 'Invoice' },
                { key: 'contract', label: 'Agreement' },
                { key: 'terms', label: 'T&C' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDocType(t.key)}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    docType === t.key
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Doc Number
                </label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Client Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Client Details
            </h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Business / Client Name
                </label>
                <input
                  type="text"
                  value={client.name}
                  onChange={(e) => setClient({ ...client, name: e.target.value })}
                  placeholder="Maruthi Homoeo Care"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Address
                </label>
                <textarea
                  rows={2}
                  value={client.address}
                  onChange={(e) => setClient({ ...client, address: e.target.value })}
                  placeholder="Street, Area, City, PIN"
                  className="mt-1 w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={client.phone}
                    onChange={(e) => setClient({ ...client, phone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Email
                  </label>
                  <input
                    type="email"
                    value={client.email}
                    onChange={(e) => setClient({ ...client, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Client GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={client.gstin}
                  onChange={(e) => setClient({ ...client, gstin: e.target.value })}
                  placeholder="29ABCDE1234F1Z5"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs outline-none focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Project & Scope Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project &amp; Scope
            </h2>
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Included Deliverables
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SCOPE_OPTIONS.map((item) => {
                    const checked = selectedScope.includes(item);
                    return (
                      <label
                        key={item}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                          checked
                            ? 'border-slate-900 bg-slate-900/5 font-medium text-slate-900'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleScope(item)}
                          className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-900"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Delivery Timeline
                  </label>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
                  >
                    {TIMELINES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Payment Split
                  </label>
                  <select
                    value={paymentSplit}
                    onChange={(e) => setPaymentSplit(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
                  >
                    {PAYMENT_SPLITS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Line Items & Pricing */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Line Items &amp; Pricing
              </h2>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3 w-3" />
                Add Row
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {lineItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateLineItem(idx, 'description', e.target.value)}
                    placeholder="Service description"
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-xs outline-none focus:border-slate-900"
                  />
                  <input
                    type="number"
                    min="0"
                    value={item.amount}
                    onChange={(e) => updateLineItem(idx, 'amount', e.target.value)}
                    className="w-24 rounded-lg border border-slate-300 px-2.5 py-2 text-right font-mono text-xs outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => removeLineItem(idx)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-slate-900"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Base Amount
                </label>
                <input
                  type="number"
                  min="0"
                  value={baseAmount}
                  onChange={(e) => setBaseAmountOverride(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700">
              <span>Apply 18% GST</span>
              <input
                type="checkbox"
                checked={gstEnabled}
                onChange={(e) => setGstEnabled(e.target.checked)}
                className="h-4 w-4 accent-slate-900"
              />
            </label>

            <div className="mt-3">
              <label className="block text-[11px] font-semibold text-slate-600">
                Footer Note
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {/* My Details Block (localStorage-saved) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setShowMyDetailsEditor((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-500" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    My Details (Saved Locally)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {myDetails.name} · {myDetails.location}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-indigo-600">
                {showMyDetailsEditor ? 'Done' : 'Edit'}
              </span>
            </button>

            {showMyDetailsEditor && (
              <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={myDetails.name}
                      onChange={(e) =>
                        setMyDetails({ ...myDetails, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Brand / Studio
                    </label>
                    <input
                      type="text"
                      value={myDetails.brand}
                      onChange={(e) =>
                        setMyDetails({ ...myDetails, brand: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      City / Location
                    </label>
                    <input
                      type="text"
                      value={myDetails.location}
                      onChange={(e) =>
                        setMyDetails({ ...myDetails, location: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Email
                    </label>
                    <input
                      type="email"
                      value={myDetails.email}
                      onChange={(e) =>
                        setMyDetails({ ...myDetails, email: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    UPI ID / Bank Details
                  </label>
                  <textarea
                    rows={2}
                    value={myDetails.payment_info}
                    onChange={(e) =>
                      setMyDetails({ ...myDetails, payment_info: e.target.value })
                    }
                    className="mt-1 w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: LIVE A4 PRINT PREVIEW */}
        <section className="print-reset flex justify-center lg:col-span-7 xl:col-span-8">
          <div className="a4-sheet shadow-paper rounded-xl border border-slate-200 bg-white">
            <div className="a4-inner flex min-h-[297mm] flex-col p-8 sm:p-12">
              {/* Document Header */}
              <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-slate-900 pb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                      A
                    </div>
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
                      {myDetails.brand || 'Abhiview'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium text-slate-700">
                    {myDetails.name}
                  </p>
                  <p className="text-xs text-slate-500">{myDetails.location}</p>
                  <p className="text-xs text-slate-500">{myDetails.email}</p>
                  {myDetails.gstin && (
                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                      GSTIN: {myDetails.gstin}
                    </p>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-white">
                    <FileText className="h-3 w-3" />
                    {docTitle}
                  </div>
                  <p className="mt-3 font-mono text-sm font-bold text-slate-900">
                    #{docNumber}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Issue Date: <span className="font-medium text-slate-700">{issueDate}</span>
                  </p>
                  {docType === 'invoice' && (
                    <p className="text-xs text-slate-500">
                      Due Date: <span className="font-medium text-slate-700">{dueDate}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Bill To / Parties Block */}
              <div className="mt-6 grid gap-6 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {docType === 'invoice' ? 'Billed To' : 'Client'}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {clientDisplayName}
                  </p>
                  {client.address && (
                    <p className="mt-0.5 whitespace-pre-line text-xs text-slate-600">
                      {client.address}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600">
                    {client.phone && <span>{client.phone}</span>}
                    {client.email && <span>{client.email}</span>}
                  </div>
                  {client.gstin && (
                    <p className="mt-1 font-mono text-[11px] text-slate-600">
                      GSTIN: {client.gstin}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Project Summary
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {projectName || 'Website Project'}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Timeline: <span className="font-semibold text-slate-800">{timeline}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Payment Terms:{' '}
                    <span className="font-semibold text-slate-800">{paymentSplit}</span>
                  </p>
                </div>
              </div>

              {/* ================= INVOICE BODY ================= */}
              {docType === 'invoice' && (
                <div className="mt-7 flex-1">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-300 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-4">#</th>
                        <th className="py-2.5 pr-4">Description</th>
                        <th className="py-2.5 text-right">Amount ({currency})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lineItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-3 pr-4 font-mono text-slate-400">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="py-3 pr-4 font-medium text-slate-800">
                            {item.description || 'Service item'}
                          </td>
                          <td className="py-3 text-right font-mono font-semibold text-slate-900">
                            {formatMoney(item.amount, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {selectedScope.length > 0 && (
                    <div className="mt-5 rounded-lg border border-slate-200 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Included Scope Checklist
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedScope.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            <Check className="h-3 w-3 text-emerald-600" />
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Totals */}
                  <div className="avoid-break mt-7 flex justify-end">
                    <div className="w-full max-w-xs space-y-2 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span className="font-mono font-medium text-slate-900">
                          {formatMoney(baseAmount, currency)}
                        </span>
                      </div>
                      {gstEnabled && (
                        <div className="flex justify-between text-slate-600">
                          <span>GST (18%)</span>
                          <span className="font-mono font-medium text-slate-900">
                            {formatMoney(gstAmount, currency)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between border-t-2 border-slate-900 pt-2 text-sm font-bold text-slate-900">
                        <span>Total Due</span>
                        <span className="font-mono">
                          {formatMoney(totalAmount, currency)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                        <div className="flex justify-between">
                          <span>Advance Payable</span>
                          <span className="font-mono font-semibold text-slate-900">
                            {formatMoney(advanceAmount, currency)}
                          </span>
                        </div>
                        {balanceAmount > 0 && (
                          <div className="mt-1 flex justify-between">
                            <span>Balance on Delivery</span>
                            <span className="font-mono font-medium text-slate-800">
                              {formatMoney(balanceAmount, currency)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="avoid-break mt-8 rounded-lg border border-slate-200 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Payment Details
                    </p>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-slate-800">
                      {myDetails.payment_info}
                    </p>
                    {notes && (
                      <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                        {notes}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ================= SERVICE AGREEMENT BODY ================= */}
              {docType === 'contract' && (
                <div className="mt-6 flex-1 space-y-4 text-xs leading-relaxed text-slate-700">
                  <p>
                    This Service Agreement is entered into on{' '}
                    <span className="font-semibold text-slate-900">{issueDate}</span> between{' '}
                    <span className="font-semibold text-slate-900">
                      {myDetails.name} ({myDetails.brand})
                    </span>{' '}
                    (“Developer”) and{' '}
                    <span className="font-semibold text-slate-900">{clientDisplayName}</span>{' '}
                    (“Client”) for the project titled{' '}
                    <span className="font-semibold text-slate-900">“{projectName}”</span>.
                  </p>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      1. Scope of Work
                    </h3>
                    <p className="mt-1">
                      Developer agrees to design, configure, and deliver the following agreed
                      items: <span className="font-medium text-slate-900">{scopeSentence}</span>.
                      Any additional pages, third-party integrations, or feature requests outside
                      this scope will be quoted separately.
                    </p>
                  </div>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      2. Fees &amp; Payment Schedule
                    </h3>
                    <p className="mt-1">
                      The total project fee is{' '}
                      <span className="font-semibold text-slate-900">
                        {formatMoney(totalAmount, currency)}
                      </span>{' '}
                      {gstEnabled ? '(inclusive of 18% GST)' : '(exclusive of GST, if applicable)'}.
                      Payment structure:{' '}
                      <span className="font-semibold text-slate-900">{paymentSplit}</span>{' '}
                      ({formatMoney(advanceAmount, currency)} upfront to commence work
                      {balanceAmount > 0
                        ? ` and ${formatMoney(balanceAmount, currency)} prior to final production handoff`
                        : ''}
                      ).
                    </p>
                  </div>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      3. Delivery Timeline
                    </h3>
                    <p className="mt-1">
                      Estimated completion is{' '}
                      <span className="font-semibold text-slate-900">{timeline}</span> from the
                      date the advance payment and all required client assets (logo, text, photos,
                      and domain access) are received.
                    </p>
                  </div>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      4. Revisions
                    </h3>
                    <p className="mt-1">
                      This agreement includes <span className="font-semibold text-slate-900">two (2) consolidated rounds of revisions</span>{' '}
                      covering layout adjustments, copy edits, and styling tweaks. Further revision
                      rounds will be billed at an agreed hourly or fixed rate.
                    </p>
                  </div>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      5. Ownership &amp; Handover
                    </h3>
                    <p className="mt-1">
                      Full ownership of the final website build, domain configuration, and hosting
                      setup transfers to {clientDisplayName} strictly upon receipt of 100% final
                      payment. Until then, all work remains the intellectual property of Developer.
                    </p>
                  </div>

                  <div className="avoid-break">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      6. Post-Launch Support &amp; Cancellation
                    </h3>
                    <p className="mt-1">
                      Developer provides <span className="font-semibold text-slate-900">14 days of free post-launch bug fixes</span>{' '}
                      covering defects in the delivered scope. If the Client cancels after kickoff,
                      the advance payment is non-refundable to cover completed design and
                      development time.
                    </p>
                  </div>

                  {/* Signature Block */}
                  <div className="avoid-break mt-10 grid grid-cols-2 gap-10 pt-8">
                    <div>
                      <div className="h-10 border-b border-slate-400" />
                      <p className="mt-2 font-bold text-slate-900">{myDetails.name}</p>
                      <p className="text-[11px] text-slate-500">
                        Developer · {myDetails.brand}
                      </p>
                    </div>
                    <div>
                      <div className="h-10 border-b border-slate-400" />
                      <p className="mt-2 font-bold text-slate-900">{clientDisplayName}</p>
                      <p className="text-[11px] text-slate-500">Authorized Client Signatory</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= TERMS & CONDITIONS BODY ================= */}
              {docType === 'terms' && (
                <div className="mt-6 flex-1 space-y-4 text-xs leading-relaxed text-slate-700">
                  <p>
                    These Terms &amp; Conditions govern the delivery of{' '}
                    <span className="font-semibold text-slate-900">{projectName}</span> for{' '}
                    <span className="font-semibold text-slate-900">{clientDisplayName}</span> by{' '}
                    <span className="font-semibold text-slate-900">{myDetails.brand}</span>.
                  </p>

                  {[
                    {
                      title: '1. Project Scope',
                      body: `The agreed deliverables consist solely of: ${scopeSentence}. Third-party subscription fees (domain renewals, paid plugins, premium fonts, or SMS/email gateways) are billed directly to the Client unless explicitly listed on the invoice.`,
                    },
                    {
                      title: '2. Payment Terms',
                      body: `Total project value is ${formatMoney(totalAmount, currency)}${gstEnabled ? ' (including 18% GST)' : ''} payable under the ${paymentSplit} schedule. Work begins once the initial payment is confirmed.`,
                    },
                    {
                      title: '3. Client Responsibilities & Timeline',
                      body: `Standard turnaround is ${timeline} once all content, brand assets, and approvals are shared. Delays in receiving feedback or credentials will extend the delivery date accordingly.`,
                    },
                    {
                      title: '4. Revision Rounds',
                      body: 'Two (2) rounds of revisions are included before launch. Feedback should be shared as a single consolidated list to maintain the delivery schedule.',
                    },
                    {
                      title: '5. Domain, Hosting & IP Transfer',
                      body: 'Upon clearance of final payment, full administrative access and ownership of the website, domain routing, and hosting configurations are transferred to the Client.',
                    },
                    {
                      title: '6. 14-Day Bug Fix Window',
                      body: 'For 14 calendar days after going live, any technical bugs or rendering issues within the agreed scope will be resolved at no extra charge. New features or redesigns are quoted separately.',
                    },
                    {
                      title: '7. Cancellation & Refunds',
                      body: 'Advance payments are non-refundable once project work has commenced. If a project is paused by the Client for more than 30 days, a reactivation fee may apply to resume work.',
                    },
                  ].map((clause) => (
                    <div key={clause.title} className="avoid-break">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        {clause.title}
                      </h3>
                      <p className="mt-1">{clause.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer */}
              <div className="mt-auto border-t border-slate-200 pt-4 text-[10px] text-slate-400">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {myDetails.brand} · {myDetails.email}
                  </span>
                  <span className="font-mono">{docNumber}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
