import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { fetchActiveDemoBySlug } from '../lib/supabase';
import ClinicTemplate from '../templates/ClinicTemplate';
import BoutiqueTemplate from '../templates/BoutiqueTemplate';
import AgencyTemplate from '../templates/AgencyTemplate';
import { injectGoogleFont } from '../templates/templateUtils';

export function DemoNotFound({ showDashboardLink = false }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Demo Expired or Not Found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This preview link is either inactive, has been moved, or is no longer available.
          Please contact Abhiview for an updated link.
        </p>
        {showDashboardLink && (
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        )}
      </div>
    </div>
  );
}

export default function DemoViewer({ isDashboardHost = false }) {
  const { category, slug, '*': splat = '' } = useParams();
  const [demo, setDemo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const subPath = String(splat || '')
    .split('/')[0]
    .trim()
    .toLowerCase();

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchActiveDemoBySlug(slug, category);
        if (active) setDemo(result);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load demo.');
      } finally {
        if (active) setLoading(false);
      }
    }
    if (slug) {
      load();
    } else {
      setLoading(false);
    }
    return () => {
      active = false;
    };
  }, [category, slug]);

  useEffect(() => {
    if (demo?.business_name) {
      const pageLabel = subPath ? subPath.charAt(0).toUpperCase() + subPath.slice(1) : '';
      document.title = pageLabel
        ? `${pageLabel} | ${demo.business_name}`
        : `${demo.business_name} — Preview`;
    }
    if (demo?.design?.font_heading) {
      injectGoogleFont(demo.design.font_heading);
    }
  }, [demo, subPath]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          Loading preview…
        </div>
      </div>
    );
  }

  if (error || !demo) {
    return <DemoNotFound showDashboardLink={isDashboardHost} />;
  }

  const templateKey = (demo.category || category || '').toLowerCase();
  const basePath = `/${category || templateKey}/${slug}`;

  if (templateKey === 'boutique') {
    return <BoutiqueTemplate demo={demo} subPath={subPath} basePath={basePath} />;
  }
  if (templateKey === 'agency') {
    return <AgencyTemplate demo={demo} subPath={subPath} basePath={basePath} />;
  }
  return <ClinicTemplate demo={demo} subPath={subPath} basePath={basePath} />;
}
