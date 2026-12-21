import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import {
  supabase,
  isSupabaseConfigured,
  getLocalPreviewMode,
  setLocalPreviewMode,
} from './lib/supabase';
import AuthGate from './components/AuthGate';
import AdminDashboard from './pages/AdminDashboard';
import DocumentGenerator from './pages/DocumentGenerator';
import ContractGenerator from './pages/ContractGenerator';
import DemoViewer, { DemoNotFound } from './pages/DemoViewer';

function isDashboardHostname() {
  const host = window.location.hostname;
  return (
    host === 'dashboard.abhiview.in' ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [session, setSession] = useState(null);
  const [isLocalPreview, setIsLocalPreview] = useState(
    !isSupabaseConfigured && getLocalPreviewMode()
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data?.session || null);
        setChecking(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
      setSession(null);
    } else {
      setLocalPreviewMode(false);
      setIsLocalPreview(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!session && !isLocalPreview) {
    return (
      <AuthGate
        onAuthenticated={(nextSession, localFlag) => {
          setSession(nextSession);
          setIsLocalPreview(Boolean(localFlag));
        }}
      />
    );
  }

  return children({
    session,
    isLocalPreview,
    onSignOut: handleSignOut,
  });
}

export default function App() {
  const isDashboardHost = isDashboardHostname();

  return (
    <BrowserRouter>
      {isDashboardHost ? (
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                {({ isLocalPreview, onSignOut }) => (
                  <AdminDashboard
                    isLocalPreview={isLocalPreview}
                    onSignOut={onSignOut}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents"
            element={
              <ProtectedRoute>
                {({ isLocalPreview, onSignOut }) => (
                  <DocumentGenerator
                    isLocalPreview={isLocalPreview}
                    onSignOut={onSignOut}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents/:demoId"
            element={
              <ProtectedRoute>
                {({ isLocalPreview, onSignOut }) => (
                  <DocumentGenerator
                    isLocalPreview={isLocalPreview}
                    onSignOut={onSignOut}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/contracts"
            element={
              <ProtectedRoute>
                {({ isLocalPreview, onSignOut }) => (
                  <ContractGenerator
                    isLocalPreview={isLocalPreview}
                    onSignOut={onSignOut}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/contracts/:demoId"
            element={
              <ProtectedRoute>
                {({ isLocalPreview, onSignOut }) => (
                  <ContractGenerator
                    isLocalPreview={isLocalPreview}
                    onSignOut={onSignOut}
                  />
                )}
              </ProtectedRoute>
            }
          />
          <Route
            path="/:category/:slug/*"
            element={<DemoViewer isDashboardHost={true} />}
          />
          <Route path="*" element={<DemoNotFound showDashboardLink={true} />} />
        </Routes>
      ) : (
        <Routes>
          <Route
            path="/:category/:slug/*"
            element={<DemoViewer isDashboardHost={false} />}
          />
          <Route path="*" element={<DemoNotFound showDashboardLink={false} />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
