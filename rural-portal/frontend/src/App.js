// src/App.js
import React, { Suspense, Component } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from 'react-query';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar        from './components/layout/Navbar';
import { PageLoader } from './components/ui';

// Pages
import Home           from './pages/Home';
import Login, { Register } from './pages/Login';
import Problems       from './pages/Problems';
import ProblemDetail  from './pages/ProblemDetail';
import ReportProblem  from './pages/ReportProblem';
import WorkProgress   from './pages/WorkProgress';
import Admin          from './pages/Admin';

import './styles/globals.css';

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:  5 * 60 * 1000,
      cacheTime:  10 * 60 * 1000,
      retry:      1,
      refetchOnWindowFocus: false,
    },
  },
});

/* ── Route guards ──────────────────────────────────────────── */
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader/>;
  return user ? children : <Navigate to="/login" replace/>;
}

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <PageLoader/>;
  if (!user)    return <Navigate to="/login" replace/>;
  if (!isAdmin) return <Navigate to="/" replace/>;
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader/>;
  return user ? <Navigate to="/" replace/> : children;
}

/* ── Error boundary ─────────────────────────────────────────── */
class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: 'var(--font-body)', background: 'var(--cream)' }}>
          <div style={{ fontSize: 52, marginBottom: 20 }}>⚠️</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--ink)', marginBottom: 10 }}>
            Something went wrong
          </h2>
          <p style={{ fontSize: 14, color: 'var(--ink-60)', maxWidth: 400, textAlign: 'center', marginBottom: 24, lineHeight: 1.6 }}>
            An unexpected error occurred. Please refresh the page or navigate back to home.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => window.location.reload()}
              style={{ padding: '10px 20px', background: 'var(--forest)', color: '#fff', border: 'none', borderRadius: 'var(--r-md)', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
              Refresh page
            </button>
            <button onClick={() => window.location.href = '/'}
              style={{ padding: '10px 20px', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
              Go home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ── Layout wrapper ─────────────────────────────────────────── */
function AppLayout({ children }) {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  return (
    <>
      {!isAdminRoute && <Navbar/>}
      <main>{children}</main>
    </>
  );
}

/* ── Toast config ───────────────────────────────────────────── */
const toastOptions = {
  duration: 3500,
  style: {
    fontFamily: 'var(--font-body)',
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 'var(--r-md)',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border)',
  },
  success: {
    iconTheme: { primary: 'var(--forest)', secondary: 'var(--lime)' },
  },
  error: {
    iconTheme: { primary: 'var(--danger)', secondary: '#fff' },
  },
};

/* ── Root App ───────────────────────────────────────────────── */
export default function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <BrowserRouter>
              <Toaster position="top-right" toastOptions={toastOptions}/>
              <AppLayout>
                <Suspense fallback={<PageLoader/>}>
                  <Routes>
                    {/* Public routes */}
                    <Route path="/"           element={<Home/>}/>
                    <Route path="/problems"   element={<Problems/>}/>
                    <Route path="/problems/:id" element={<ProblemDetail/>}/>
                    <Route path="/problems/:id/work-progress" element={<WorkProgress/>}/>

                    {/* Auth routes — redirect if already logged in */}
                    <Route path="/login"    element={<PublicOnlyRoute><Login/></PublicOnlyRoute>}/>
                    <Route path="/register" element={<PublicOnlyRoute><Register/></PublicOnlyRoute>}/>

                    {/* Protected routes */}
                    <Route path="/report"   element={<PrivateRoute><ReportProblem/></PrivateRoute>}/>

                    {/* Admin */}
                    <Route path="/admin/*"  element={<AdminRoute><Admin/></AdminRoute>}/>

                    {/* Fallback */}
                    <Route path="*"         element={<Navigate to="/" replace/>}/>
                  </Routes>
                </Suspense>
              </AppLayout>
            </BrowserRouter>
          </AuthProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}
