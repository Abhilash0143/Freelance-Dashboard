import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Printer,
  Save,
  Check,
  Loader2,
  FileSignature,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  fetchAllDemos,
  fetchAllDocuments,
  createDocument,
  computeNextDocNumber,
} from '../lib/supabase';

const DEFAULT_DELIVERABLES = [
  'Custom Website Design & Development',
  'Mobile Responsiveness (Phone, Tablet & Desktop)',
  'Google Maps & WhatsApp Integration',
  'Basic On-Page SEO & Meta Tags',
  'Domain Routing, SSL & Launch Deployment',
];

function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export default function ContractGenerator() {
  const { demoId } = useParams();
  const [demos, setDemos] = useState([]);
  const [selectedDemoId, setSelectedDemoId] = useState(demoId || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Agreement metadata
  const [docNumber, setDocNumber] = useState(`ABV-${new Date().getFullYear()}-001`);
  const [agreementDate, setAgreementDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Service Provider
  const [provider, setProvider] = useState({
    name: 'Abhilash S',
    brand: 'AbhiView',
    location: 'Bengaluru, Karnataka, India',
    email: 'abhilash@abhiview.in',
    phone: '+91 98000 00000',
  });

  // Client Details
  const [client, setClient] = useState({
    businessName: '',
    contactPerson: '',
    address: '',
    phone: '',
    email: '',
  });

  // Scope & Deliverables
  const [projectTitle, setProjectTitle] = useState('Website Design & Development');
  const [deliverables, setDeliverables] = useState(DEFAULT_DELIVERABLES);
  const [newDeliverable, setNewDeliverable] = useState('');

  // Commercial Terms
  const [totalFee, setTotalFee] = useState(25000);
  const [advancePercent, setAdvancePercent] = useState(50);
  const [timeline, setTimeline] = useState('14 Days');
  const [revisionRounds, setRevisionRounds] = useState(2);
  const [amcNote, setAmcNote] = useState(
    'Optional annual hosting, domain renewal & maintenance can be availed separately upon mutual agreement.'
  );

  const feeNum = Number(totalFee) || 0;
  const advPct = Math.min(100, Math.max(0, Number(advancePercent) || 0));
  const advanceAmount = Math.round((feeNum * advPct) / 100);
  const balanceAmount = feeNum - advanceAmount;

  function applyDemo(demo) {
    if (!demo) return;
    setSelectedDemoId(demo.id);
    setClient({
      businessName: demo.business_name || '',
      contactPerson: '',
      address: demo.contact?.address || '',
      phone: demo.contact?.phone || '',
      email: demo.contact?.email || '',
    });
    setProjectTitle(`${demo.business_name} — Website Design & Development`);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [demoRows, docRows] = await Promise.all([
          fetchAllDemos(),
          fetchAllDocuments(),
        ]);
        if (!active) return;
        setDemos(demoRows);
        setDocNumber(computeNextDocNumber(docRows));
        if (demoId) {
          const match = demoRows.find((d) => d.id === demoId);
          if (match) applyDemo(match);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [demoId]);

  useEffect(() => {
    document.title = `${docNumber} — Service Agreement`;
  }, [docNumber]);

  function addDeliverable() {
    const trimmed = newDeliverable.trim();
    if (!trimmed) return;
    setDeliverables((prev) => [...prev, trimmed]);
    setNewDeliverable('');
  }

  function removeDeliverable(idx) {
    setDeliverables((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    setSaving(true);
    setSavedMsg('');
    try {
      await createDocument({
        demo_id: selectedDemoId || null,
        doc_type: 'contract',
        doc_number: docNumber,
        client_details: {
          name: client.businessName,
          contact_person: client.contactPerson,
          address: client.address,
          phone: client.phone,
          email: client.email,
        },
        project_details: {
          project_name: projectTitle,
          scope: deliverables,
          delivery_timeline: timeline,
          revision_rounds: revisionRounds,
          payment_split: `${advPct}% Advance / ${100 - advPct}% On Delivery`,
          notes: amcNote,
        },
        pricing: {
          currency: 'INR',
          base_amount: feeNum,
          gst_enabled: false,
          gst_amount: 0,
          total_amount: feeNum,
        },
      });
      setSavedMsg('Saved to History');
      window.setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setSavedMsg(err?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  const clientDisplay = client.businessName.trim() || '[Client Business Name]';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading contract builder…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900">
      {/* Top Bar (hidden on print) */}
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
              <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                Client Contract Generator
              </h1>
              <p className="text-[11px] text-slate-500">
                {docNumber} · Service Agreement / Website Development Contract
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedMsg && (
              <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
                <Check className="h-3.5 w-3.5" />
                {savedMsg}
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save to History</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>
      </header>

      <div className="print-reset mx-auto grid max-w-[1600px] gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* LEFT FORM (hidden during print) */}
        <section className="no-print space-y-5 lg:col-span-5 xl:col-span-4">
          {/* Auto-fill from Demo */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Auto-Fill from Existing Demo
            </label>
            <select
              value={selectedDemoId}
              onChange={(e) => {
                const match = demos.find((d) => d.id === e.target.value);
                if (match) applyDemo(match);
                else setSelectedDemoId('');
              }}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-blue-600"
            >
              <option value="">Select a client demo…</option>
              {demos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.business_name} ({d.category})
                </option>
              ))}
            </select>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Agreement No.
                </label>
                <input
                  type="text"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Date
                </label>
                <input
                  type="date"
                  value={agreementDate}
                  onChange={(e) => setAgreementDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Service Provider */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Service Provider
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Name"
                value={provider.name}
                onChange={(e) => setProvider({ ...provider, name: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Brand"
                value={provider.brand}
                onChange={(e) => setProvider({ ...provider, brand: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="City / Location"
                value={provider.location}
                onChange={(e) => setProvider({ ...provider, location: e.target.value })}
                className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="email"
                placeholder="Email"
                value={provider.email}
                onChange={(e) => setProvider({ ...provider, email: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Phone"
                value={provider.phone}
                onChange={(e) => setProvider({ ...provider, phone: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Client Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Client Details
            </h2>
            <div className="mt-3 space-y-3">
              <input
                type="text"
                placeholder="Client Business Name"
                value={client.businessName}
                onChange={(e) => setClient({ ...client, businessName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Authorized Contact Person"
                value={client.contactPerson}
                onChange={(e) => setClient({ ...client, contactPerson: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder="Client Address"
                value={client.address}
                onChange={(e) => setClient({ ...client, address: e.target.value })}
                className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Phone"
                  value={client.phone}
                  onChange={(e) => setClient({ ...client, phone: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={client.email}
                  onChange={(e) => setClient({ ...client, email: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Scope & Deliverables */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Project Scope &amp; Deliverables
            </h2>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="mt-2.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium"
            />
            <ul className="mt-3 space-y-1.5">
              {deliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => removeDeliverable(idx)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                placeholder="Add deliverable…"
                value={newDeliverable}
                onChange={(e) => setNewDeliverable(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDeliverable();
                  }
                }}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addDeliverable}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Commercial Terms */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Fees, Timeline &amp; Revisions
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Total Fee (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={totalFee}
                  onChange={(e) => setTotalFee(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Advance (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={advancePercent}
                  onChange={(e) => setAdvancePercent(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Timeline
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="14 Days"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Revision Rounds
                </label>
                <input
                  type="number"
                  min="0"
                  value={revisionRounds}
                  onChange={(e) => setRevisionRounds(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-[11px] font-semibold text-slate-600">
                Optional AMC / Hosting / Domain Note
              </label>
              <textarea
                rows={2}
                value={amcNote}
                onChange={(e) => setAmcNote(e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </section>

        {/* RIGHT: PRINT-READY A4 CONTRACT PREVIEW */}
        <section className="print-reset flex justify-center lg:col-span-7 xl:col-span-8">
          <div className="a4-sheet shadow-paper rounded-xl border border-slate-200 bg-white">
            <div className="a4-inner flex min-h-[297mm] flex-col p-8 sm:p-12">
              {/* Contract Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f172a] text-sm font-black text-amber-400">
                      A
                    </div>
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
                      {provider.brand}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-700">{provider.name}</p>
                  <p className="text-xs text-slate-500">{provider.location}</p>
                  <p className="text-xs text-slate-500">
                    {provider.email} · {provider.phone}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    <FileSignature className="h-3.5 w-3.5" />
                    Service Agreement
                  </span>
                  <p className="mt-2 font-mono text-sm font-bold text-slate-900">#{docNumber}</p>
                  <p className="text-xs text-slate-500">Date: {agreementDate}</p>
                </div>
              </div>

              <h2 className="mt-6 text-center text-base font-extrabold uppercase tracking-wider text-slate-900">
                Website Development Service Agreement
              </h2>

              <p className="mt-4 text-xs leading-relaxed text-slate-700">
                This Website Development Service Agreement (“Agreement”) is entered into on{' '}
                <strong>{agreementDate}</strong> between{' '}
                <strong>
                  {provider.name} ({provider.brand})
                </strong>
                , located at {provider.location} (“Service Provider”), and{' '}
                <strong>{clientDisplay}</strong>
                {client.contactPerson ? ` (represented by ${client.contactPerson})` : ''}
                {client.address ? `, ${client.address}` : ''} (“Client”).
              </p>

              {/* Parties Snapshot */}
              <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total Project Fee
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                    {formatINR(feeNum)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Payment Split
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {advPct}% Advance ({formatINR(advanceAmount)})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Timeline &amp; Revisions
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {timeline} · {revisionRounds} Rounds
                  </p>
                </div>
              </div>

              {/* Clauses */}
              <div className="mt-6 flex-1 space-y-3.5 text-[11.5px] leading-relaxed text-slate-700">
                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    1. Scope of Work &amp; Deliverables
                  </h3>
                  <p className="mt-1">
                    The Service Provider agrees to deliver <strong>{projectTitle}</strong> comprising:
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">
                    {deliverables.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    2. Payment Terms &amp; Schedule
                  </h3>
                  <p className="mt-1">
                    Total fee is <strong>{formatINR(feeNum)}</strong>: an upfront deposit of{' '}
                    <strong>{formatINR(advanceAmount)} ({advPct}%)</strong> is payable before work
                    commences and is <strong>non-refundable once work begins</strong>. The remaining
                    balance of <strong>{formatINR(balanceAmount)} ({100 - advPct}%)</strong> is due
                    upon completion and prior to final live handover/deployment.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    3. Client Responsibilities
                  </h3>
                  <p className="mt-1">
                    The Client agrees to supply accurate logos, text copy, images, contact details,
                    domain access, and timely review approvals required to execute the project.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    4. Revisions &amp; Change Requests
                  </h3>
                  <p className="mt-1">
                    This Agreement includes <strong>{revisionRounds} consolidated revision round(s)</strong>{' '}
                    within the original scope. Additional revision rounds, new pages, or out-of-scope
                    features will be quoted and billed separately.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    5. Timeline &amp; Delays
                  </h3>
                  <p className="mt-1">
                    Estimated delivery is <strong>{timeline}</strong> from receipt of the advance
                    payment and complete client assets. Any delay by the Client in providing content
                    or feedback extends the delivery timeline accordingly.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    6. Hosting, Domain &amp; Third-Party Costs
                  </h3>
                  <p className="mt-1">
                    Domain registrations, hosting renewals, paid plugins, premium fonts, or
                    third-party API/subscription charges are borne by the Client unless explicitly
                    agreed in writing. {amcNote}
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    7. Intellectual Property &amp; Ownership
                  </h3>
                  <p className="mt-1">
                    Upon receipt of <strong>100% final payment</strong>, ownership of the final
                    delivered website transfers to the Client. {provider.brand} retains the right to
                    display the project in its portfolio and showcase materials.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    8. Termination &amp; Cancellation
                  </h3>
                  <p className="mt-1">
                    Either party may terminate this Agreement with written notice. Work completed
                    prior to termination will be billed on a pro-rated basis, and the upfront
                    deposit remains non-refundable once project work has commenced.
                  </p>
                </div>

                <div className="avoid-break">
                  <h3 className="font-bold uppercase tracking-wide text-slate-900">
                    9. Limitation of Liability &amp; Jurisdiction
                  </h3>
                  <p className="mt-1">
                    The Service Provider’s maximum liability under this Agreement shall not exceed
                    the total fee paid by the Client. This Agreement is governed by the laws of{' '}
                    <strong>India</strong>, and any disputes shall be subject to the exclusive
                    jurisdiction of the courts in <strong>Bengaluru, Karnataka</strong>.
                  </p>
                </div>
              </div>

              {/* Dual Signature Block */}
              <div className="avoid-break mt-10 grid grid-cols-2 gap-12 border-t border-slate-200 pt-8 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Service Provider
                  </p>
                  <div className="mt-8 h-8 border-b border-slate-400" />
                  <p className="mt-1.5 font-bold text-slate-900">
                    {provider.name} ({provider.brand})
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">Date: {agreementDate}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Client Acceptance
                  </p>
                  <div className="mt-8 h-8 border-b border-slate-400" />
                  <p className="mt-1.5 font-bold text-slate-900">
                    {client.contactPerson || clientDisplay}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {clientDisplay} · Date: ____________
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
