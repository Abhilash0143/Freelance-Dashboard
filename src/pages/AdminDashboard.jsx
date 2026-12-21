import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  FileText,
  Copy,
  Check,
  ExternalLink,
  Code2,
  Trash2,
  LogOut,
  Search,
  LayoutGrid,
  History,
  X,
  AlertCircle,
  Loader2,
  Printer,
  CopyPlus,
  Sparkles,
  Wand2,
  Globe,
  Layers,
  CheckCircle2,
  FileCheck2,
  FileSignature,
} from 'lucide-react';
import {
  fetchAllDemos,
  createDemo,
  updateDemo,
  deleteDemo,
  fetchAllDocuments,
  createDocument,
  deleteDocument,
  computeNextDocNumber,
} from '../lib/supabase';
import { MOCK_DEMOS } from '../data/mockDemos';
import { resolveTemplatePages } from '../templates/templateUtils';

const CATEGORY_BADGES = {
  clinic: 'bg-teal-50 text-teal-700 border-teal-200',
  boutique: 'bg-amber-50 text-amber-800 border-amber-200',
  agency: 'bg-blue-50 text-blue-700 border-blue-200',
};

const DOC_TYPE_LABELS = {
  invoice: { label: 'Invoice', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  contract: { label: 'Service Agreement', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  terms: { label: 'Terms & Conditions', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
};

function formatCurrency(amount, currency = 'INR') {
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

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

function getProductionDemoUrl(demo) {
  return `https://demos.abhiview.in/${demo.category}/${demo.slug}`;
}

function getPreviewHref(demo) {
  return isLocalHost
    ? `/${demo.category}/${demo.slug}`
    : getProductionDemoUrl(demo);
}

function getInitials(name = '') {
  return (
    String(name || 'AB')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('') || 'AB'
  );
}

function validateDemoJson(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON must be a single object representing one client demo.');
  }
  if (!parsed.slug || typeof parsed.slug !== 'string' || !parsed.slug.trim()) {
    throw new Error('Missing required string field: "slug".');
  }
  if (!['clinic', 'boutique', 'agency'].includes(parsed.category)) {
    throw new Error('Field "category" must be "clinic", "boutique", or "agency".');
  }
  if (!parsed.business_name || typeof parsed.business_name !== 'string' || !parsed.business_name.trim()) {
    throw new Error('Missing required string field: "business_name".');
  }

  return {
    slug: parsed.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    category: parsed.category,
    business_name: parsed.business_name.trim(),
    is_active: typeof parsed.is_active === 'boolean' ? parsed.is_active : true,
    contact: parsed.contact && typeof parsed.contact === 'object' ? parsed.contact : {},
    design: parsed.design && typeof parsed.design === 'object' ? parsed.design : {},
    content: parsed.content && typeof parsed.content === 'object' ? parsed.content : {},
  };
}

function buildSampleTemplate(category) {
  const source = MOCK_DEMOS.find((d) => d.category === category) || MOCK_DEMOS[0];
  const { id, created_at, updated_at, ...rest } = source;
  return JSON.stringify(
    {
      ...rest,
      slug: `new-${category}-demo`,
      business_name: `${rest.business_name} (Copy)`,
    },
    null,
    2
  );
}

export default function AdminDashboard({ isLocalPreview, onSignOut }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('demos');
  const [demos, setDemos] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Toast & copy state
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState(null);

  // Side drawer state (Import / Edit JSON)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDemo, setEditingDemo] = useState(null);
  const [jsonText, setJsonText] = useState('');
  const [savingJson, setSavingJson] = useState(false);
  const [sampleChoice, setSampleChoice] = useState('');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    document.title = 'Dashboard — AbhiView Studio';
    loadData();
  }, []);

  function showToast(message, tone = 'dark') {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2800);
  }

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [demoRows, docRows] = await Promise.all([
        fetchAllDemos(),
        fetchAllDocuments(),
      ]);
      setDemos(demoRows);
      setDocuments(docRows);
    } catch (err) {
      setError(err?.message || 'Failed to load workspace data.');
    } finally {
      setLoading(false);
    }
  }

  // Live JSON validation inside drawer
  const jsonValidation = useMemo(() => {
    if (!jsonText.trim()) return { valid: false, message: 'Paste JSON to validate', empty: true };
    try {
      const parsed = JSON.parse(jsonText);
      validateDemoJson(parsed);
      return { valid: true, message: 'Valid JSON', parsed };
    } catch (err) {
      return { valid: false, message: err.message || 'Invalid JSON' };
    }
  }, [jsonText]);

  const filteredDemos = useMemo(() => {
    return demos.filter((demo) => {
      const matchesCat = categoryFilter === 'all' || demo.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'live' ? demo.is_active : !demo.is_active);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        demo.business_name?.toLowerCase().includes(q) ||
        demo.slug?.toLowerCase().includes(q) ||
        demo.category?.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesSearch;
    });
  }, [demos, categoryFilter, statusFilter, search]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (doc) =>
        doc.doc_number?.toLowerCase().includes(q) ||
        doc.doc_type?.toLowerCase().includes(q) ||
        doc.client_details?.name?.toLowerCase().includes(q) ||
        doc.project_details?.project_name?.toLowerCase().includes(q)
    );
  }, [documents, search]);

  const stats = useMemo(() => {
    const liveCount = demos.filter((d) => d.is_active).length;
    const uniqueCats = new Set(demos.map((d) => d.category)).size;
    return {
      total: demos.length,
      live: liveCount,
      categories: uniqueCats,
      docs: documents.length,
    };
  }, [demos, documents]);

  async function handleCopyLink(demo) {
    const url = getProductionDemoUrl(demo);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedId(demo.id);
    showToast('Copied live link to clipboard!', 'success');
    window.setTimeout(() => setCopiedId((prev) => (prev === demo.id ? null : prev)), 2000);
  }

  async function handleToggleActive(demo) {
    const nextState = !demo.is_active;
    try {
      const updated = await updateDemo(demo.id, { is_active: nextState });
      setDemos((prev) => prev.map((d) => (d.id === demo.id ? updated : d)));
      showToast(
        `${demo.business_name} set to ${nextState ? 'Live' : 'Draft'}`,
        nextState ? 'success' : 'dark'
      );
    } catch (err) {
      showToast(err?.message || 'Could not update status.', 'error');
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'demo') {
        await deleteDemo(deleteTarget.item.id);
        setDemos((prev) => prev.filter((d) => d.id !== deleteTarget.item.id));
        showToast(`Deleted "${deleteTarget.item.business_name}"`);
      } else {
        await deleteDocument(deleteTarget.item.id);
        setDocuments((prev) => prev.filter((d) => d.id !== deleteTarget.item.id));
        showToast(`Deleted ${deleteTarget.item.doc_number}`);
      }
    } catch (err) {
      showToast(err?.message || 'Delete failed.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  }

  function openImportDrawer() {
    setEditingDemo(null);
    setJsonText('');
    setSampleChoice('');
    setDrawerOpen(true);
  }

  function openEditDrawer(demo) {
    setEditingDemo(demo);
    const editablePayload = {
      slug: demo.slug,
      category: demo.category,
      business_name: demo.business_name,
      is_active: demo.is_active,
      contact: demo.contact || {},
      design: demo.design || {},
      content: demo.content || {},
    };
    setJsonText(JSON.stringify(editablePayload, null, 2));
    setSampleChoice('');
    setDrawerOpen(true);
  }

  function handleFormatJson() {
    try {
      const parsed = JSON.parse(jsonText);
      setJsonText(JSON.stringify(parsed, null, 2));
      showToast('Formatted JSON', 'success');
    } catch {
      showToast('Cannot format invalid JSON', 'error');
    }
  }

  function handleLoadSample(cat) {
    setSampleChoice(cat);
    if (!cat) return;
    setJsonText(buildSampleTemplate(cat));
  }

  async function handleSaveJson(e) {
    e.preventDefault();
    if (!jsonValidation.valid) return;
    const payload = validateDemoJson(jsonValidation.parsed);
    setSavingJson(true);
    try {
      if (editingDemo) {
        const updated = await updateDemo(editingDemo.id, payload);
        setDemos((prev) => prev.map((d) => (d.id === editingDemo.id ? updated : d)));
        showToast(`Saved changes to ${updated.business_name}`, 'success');
      } else {
        const created = await createDemo(payload);
        setDemos((prev) => [created, ...prev]);
        showToast(`Imported ${created.business_name}`, 'success');
      }
      setDrawerOpen(false);
    } catch (err) {
      showToast(err?.message || 'Failed to save demo.', 'error');
    } finally {
      setSavingJson(false);
    }
  }

  async function handleDuplicateDoc(doc) {
    try {
      const nextNum = computeNextDocNumber(documents);
      const created = await createDocument({
        demo_id: doc.demo_id || null,
        doc_type: doc.doc_type,
        doc_number: nextNum,
        client_details: doc.client_details || {},
        project_details: doc.project_details || {},
        pricing: doc.pricing || {},
      });
      setDocuments((prev) => [created, ...prev]);
      showToast(`Duplicated as ${created.doc_number}`, 'success');
    } catch (err) {
      showToast(err?.message || 'Duplicate failed.', 'error');
    }
  }

  return (
    <div className="flex min-h-screen bg-[#f4f6f9] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-[#0f172a] text-slate-200 lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-sm font-black text-slate-950 shadow-sm">
            A
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">AbhiView</p>
            <p className="text-[11px] text-slate-400">Client Demo Hub</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          <button
            type="button"
            onClick={() => setActiveTab('demos')}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'demos'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            Demo Registry
            <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
              {demos.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'documents'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            Document History
            <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
              {documents.length}
            </span>
          </button>

          <Link
            to="/documents"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <FileText className="h-4 w-4" />
            Document Generator
          </Link>

          <Link
            to="/contracts"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <FileSignature className="h-4 w-4" />
            Contracts
          </Link>
        </nav>

        <div className="border-t border-white/10 p-4">
          {isLocalPreview && (
            <div className="mb-3 flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              Local Preview Mode
            </div>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f172a] text-xs font-black text-amber-400 lg:hidden">
                A
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  {activeTab === 'demos' ? 'Demo Registry' : 'Document History'}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Manage multi-tenant client previews, JSON configs, and invoices.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/documents"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
              >
                <FileText className="h-4 w-4" />
                New Doc
              </Link>
              <button
                type="button"
                onClick={openImportDrawer}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Import JSON
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8">
          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Total Demos</p>
                <Globe className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {stats.total}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Active / Live</p>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-emerald-600">
                {stats.live}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Categories Covered</p>
                <Layers className="h-4 w-4 text-blue-500" />
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {stats.categories}
                <span className="ml-1 text-xs font-medium text-slate-400">/ 3</span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Documents Generated</p>
                <FileCheck2 className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                {stats.docs}
              </p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === 'demos'
                    ? 'Search business name or slug…'
                    : 'Search doc number or client…'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white sm:text-sm"
              />
            </div>

            {activeTab === 'demos' && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1">
                  {['all', 'clinic', 'boutique', 'agency'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        categoryFilter === cat
                          ? 'bg-[#0f172a] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="hidden h-5 w-px bg-slate-200 sm:inline-block" />
                <div className="flex gap-1">
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'live', label: 'Live' },
                    { key: 'draft', label: 'Draft' },
                  ].map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setStatusFilter(s.key)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        statusFilter === s.key
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20 text-sm text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Loading workspace…
            </div>
          ) : activeTab === 'demos' ? (
            filteredDemos.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <p className="text-sm font-semibold text-slate-800">No demos found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust your filters or import a new client JSON configuration.
                </p>
                <button
                  type="button"
                  onClick={openImportDrawer}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Import JSON
                </button>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredDemos.map((demo) => {
                  const badgeCls =
                    CATEGORY_BADGES[demo.category] || 'bg-slate-100 text-slate-700 border-slate-200';
                  const pageCount = resolveTemplatePages(demo.design, demo.category).length;
                  const primaryColor = demo.design?.primary_color || '#0f172a';
                  const accentColor = demo.design?.accent_color || '#3b82f6';

                  return (
                    <article
                      key={demo.id}
                      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                    >
                      {/* Top Row: Thumbnail + Name + Status Switch */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {demo.content?.logo_url ? (
                            <img
                              src={demo.content.logo_url}
                              alt={demo.business_name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-auto max-w-[120px] shrink-0 object-contain object-left rounded-none"
                            />
                          ) : (
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
                              style={{ backgroundColor: primaryColor }}
                            >
                              {getInitials(demo.business_name)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-slate-900">
                              {demo.business_name}
                            </h3>
                            <p className="truncate font-mono text-[11px] text-slate-500">
                              demos.abhiview.in/{demo.category}/{demo.slug}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(demo)}
                          title={demo.is_active ? 'Live (click to set Draft)' : 'Draft (click to publish)'}
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                            demo.is_active ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              demo.is_active ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Badges & Color Swatches */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeCls}`}
                        >
                          {demo.category}
                        </span>
                        <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {pageCount} pages
                        </span>
                        <span
                          className="ml-auto inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5"
                          title={`Primary: ${primaryColor} · Accent: ${accentColor}`}
                        >
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/10"
                            style={{ backgroundColor: primaryColor }}
                          />
                          <span
                            className="h-3 w-3 rounded-full ring-1 ring-black/10"
                            style={{ backgroundColor: accentColor }}
                          />
                        </span>
                      </div>

                      {/* Action Bar */}
                      <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(demo)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {copiedId === demo.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Copy Link
                        </button>
                        <a
                          href={getPreviewHref(demo)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open Preview
                        </a>
                        <button
                          type="button"
                          onClick={() => navigate(`/documents/${demo.id}`)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0f172a] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Doc
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDrawer(demo)}
                          title="Edit JSON"
                          className="ml-auto inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ type: 'demo', item: demo })}
                          title="Delete Demo"
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : filteredDocs.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <p className="text-sm font-semibold text-slate-800">No saved documents yet</p>
              <Link
                to="/documents"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <FileText className="h-4 w-4" />
                Open Document Generator
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {filteredDocs.map((doc) => {
                const badge = DOC_TYPE_LABELS[doc.doc_type] || DOC_TYPE_LABELS.invoice;
                return (
                  <div
                    key={doc.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {doc.doc_number}
                        </span>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(doc.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                        {doc.client_details?.name || 'Unnamed Client'}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {doc.project_details?.project_name || 'Website Project'} ·{' '}
                        <span className="font-semibold text-slate-800">
                          {formatCurrency(doc.pricing?.total_amount, doc.pricing?.currency)}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/documents?docId=${doc.id}`)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Open / Print PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateDoc(doc)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <CopyPlus className="h-3.5 w-3.5" />
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: 'doc', item: doc })}
                        title="Delete Document"
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-slate-200 bg-white py-2 shadow-lg lg:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('demos')}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            activeTab === 'demos' ? 'text-blue-600' : 'text-slate-500'
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          Demos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            activeTab === 'documents' ? 'text-blue-600' : 'text-slate-500'
          }`}
        >
          <History className="h-5 w-5" />
          History
        </button>
        <Link
          to="/contracts"
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-500"
        >
          <FileSignature className="h-5 w-5" />
          Contracts
        </Link>
        <Link
          to="/documents"
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-500"
        >
          <FileText className="h-5 w-5" />
          New Doc
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-500"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </nav>

      {/* Import / Edit JSON Side Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingDemo ? `Edit JSON — ${editingDemo.business_name}` : 'Import Client Demo JSON'}
                </h2>
                <p className="text-xs text-slate-500">
                  Required: <code className="font-mono">slug</code>,{' '}
                  <code className="font-mono">category</code>,{' '}
                  <code className="font-mono">business_name</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJson} className="flex flex-1 flex-col overflow-hidden p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      jsonValidation.valid
                        ? 'bg-emerald-50 text-emerald-700'
                        : jsonValidation.empty
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {jsonValidation.valid ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : !jsonValidation.empty ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : null}
                    {jsonValidation.valid ? 'Valid JSON' : jsonValidation.message}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!editingDemo && (
                    <select
                      value={sampleChoice}
                      onChange={(e) => handleLoadSample(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
                    >
                      <option value="">Load Sample Template…</option>
                      <option value="clinic">Clinic Template</option>
                      <option value="boutique">Boutique Template</option>
                      <option value="agency">Agency Template</option>
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={handleFormatJson}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Format JSON
                  </button>
                </div>
              </div>

              <label htmlFor="client-json-textarea" className="sr-only">
                Paste Client JSON
              </label>
              <textarea
                id="client-json-textarea"
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder='{"slug": "my-client", "category": "clinic", "business_name": "..."}'
                spellCheck={false}
                className="flex-1 resize-none rounded-xl border border-slate-300 bg-[#0f172a] p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none focus:border-blue-500"
              />

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingJson || !jsonValidation.valid}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingJson && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingDemo ? 'Save Changes' : 'Save Demo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.type === 'demo'
                  ? deleteTarget.item.business_name
                  : deleteTarget.item.doc_number}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-xl lg:bottom-5 ${
            toast.tone === 'success'
              ? 'bg-emerald-600'
              : toast.tone === 'error'
              ? 'bg-red-600'
              : 'bg-[#0f172a]'
          }`}
        >
          {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4" />}
          {toast.tone === 'error' && <AlertCircle className="h-4 w-4" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
