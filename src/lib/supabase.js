import { createClient } from '@supabase/supabase-js';
import { MOCK_DEMOS, MOCK_DOCUMENTS } from '../data/mockDemos';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !String(supabaseUrl).includes('your-project-id') &&
    !String(supabaseAnonKey).includes('your-anon-public-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const LOCAL_DEMOS_KEY = 'abhiview_local_demos_v1';
const LOCAL_DOCS_KEY = 'abhiview_local_docs_v1';
const LOCAL_PREVIEW_SESSION_KEY = 'abhiview_local_preview_session';

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocalPreviewMode() {
  try {
    return window.sessionStorage.getItem(LOCAL_PREVIEW_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setLocalPreviewMode(enabled) {
  try {
    if (enabled) {
      window.sessionStorage.setItem(LOCAL_PREVIEW_SESSION_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(LOCAL_PREVIEW_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

// ---------------------------------------------------------------------------
// Demos Data Helpers (Supabase when configured, localStorage+mocks otherwise)
// ---------------------------------------------------------------------------

export async function fetchAllDemos() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('client_demos')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  const stored = readJsonStorage(LOCAL_DEMOS_KEY, null);
  if (stored && stored.length > 0) return stored;
  writeJsonStorage(LOCAL_DEMOS_KEY, MOCK_DEMOS);
  return [...MOCK_DEMOS];
}

export async function fetchActiveDemoBySlug(slug, category) {
  if (isSupabaseConfigured) {
    let query = supabase
      .from('client_demos')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true);
    if (category) {
      query = query.eq('category', category);
    }
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    return data;
  }

  const demos = await fetchAllDemos();
  return (
    demos.find(
      (d) =>
        d.slug === slug &&
        d.is_active === true &&
        (!category || d.category === category)
    ) || null
  );
}

export async function fetchDemoById(id) {
  if (!id) return null;
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('client_demos')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const demos = await fetchAllDemos();
  return demos.find((d) => d.id === id) || null;
}

export async function createDemo(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('client_demos')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const demos = await fetchAllDemos();
  if (demos.some((d) => d.slug === payload.slug)) {
    throw new Error(`A demo with slug "${payload.slug}" already exists.`);
  }
  const now = new Date().toISOString();
  const created = {
    id: `demo-local-${Date.now()}`,
    is_active: true,
    ...payload,
    created_at: now,
    updated_at: now,
  };
  const next = [created, ...demos];
  writeJsonStorage(LOCAL_DEMOS_KEY, next);
  return created;
}

export async function updateDemo(id, updates) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('client_demos')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const demos = await fetchAllDemos();
  const idx = demos.findIndex((d) => d.id === id);
  if (idx === -1) throw new Error('Demo not found.');
  if (
    updates.slug &&
    demos.some((d) => d.slug === updates.slug && d.id !== id)
  ) {
    throw new Error(`A demo with slug "${updates.slug}" already exists.`);
  }
  const updated = {
    ...demos[idx],
    ...updates,
    id: demos[idx].id,
    updated_at: new Date().toISOString(),
  };
  const next = [...demos];
  next[idx] = updated;
  writeJsonStorage(LOCAL_DEMOS_KEY, next);
  return updated;
}

export async function deleteDemo(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('client_demos').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const demos = await fetchAllDemos();
  const next = demos.filter((d) => d.id !== id);
  writeJsonStorage(LOCAL_DEMOS_KEY, next);
  return true;
}

// ---------------------------------------------------------------------------
// Documents Data Helpers
// ---------------------------------------------------------------------------

export async function fetchAllDocuments() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  const stored = readJsonStorage(LOCAL_DOCS_KEY, null);
  if (stored) return stored;
  writeJsonStorage(LOCAL_DOCS_KEY, MOCK_DOCUMENTS);
  return [...MOCK_DOCUMENTS];
}

export async function fetchDocumentById(id) {
  if (!id) return null;
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  const docs = await fetchAllDocuments();
  return docs.find((d) => d.id === id) || null;
}

export async function createDocument(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('documents')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const docs = await fetchAllDocuments();
  const created = {
    id: `doc-local-${Date.now()}`,
    ...payload,
    created_at: new Date().toISOString(),
  };
  const next = [created, ...docs];
  writeJsonStorage(LOCAL_DOCS_KEY, next);
  return created;
}

export async function deleteDocument(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const docs = await fetchAllDocuments();
  writeJsonStorage(
    LOCAL_DOCS_KEY,
    docs.filter((d) => d.id !== id)
  );
  return true;
}

export function computeNextDocNumber(docs = []) {
  const year = new Date().getFullYear();
  const prefix = `ABV-${year}-`;
  let maxSeq = 0;
  for (const doc of docs) {
    const num = String(doc.doc_number || '');
    if (num.startsWith(prefix)) {
      const parsed = parseInt(num.slice(prefix.length), 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) maxSeq = parsed;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}
