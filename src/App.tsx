/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { KanbanBoard } from './pages/KanbanBoard';
import { Timeline } from './pages/Timeline';
import { Reports } from './pages/Reports';
import { Team } from './pages/Team';
import { Conversations } from './pages/Conversations';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { TermsOfService } from './pages/TermsOfService';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Support } from './pages/Support';
import { Features } from './pages/Features';
import { Integrations } from './pages/Integrations';
import { Pricing } from './pages/Pricing';
import { Changelog } from './pages/Changelog';
import { AboutUs } from './pages/AboutUs';
import { Careers } from './pages/Careers';
import { Blog } from './pages/Blog';
import { Security } from './pages/Security';
import { Workflow } from './pages/Workflow';
import { CookiePolicy } from './pages/CookiePolicy';
import { LandingPage } from './pages/LandingPage';
import { AcceptInvite } from './pages/AcceptInvite';
import { AppProvider, useAppContext } from './AppContext';
import { Toaster } from 'sonner';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const ToasterWrapper = () => {
  const { appearance } = useAppContext();
  return (
    <Toaster 
      position="top-right" 
      theme={appearance.theme as 'light' | 'dark' | 'system'}
      toastOptions={{
        className: 'font-sans',
        style: {
          borderRadius: '1rem',
          border: '1px solid var(--outline-variant)',
          background: 'var(--surface-container-high)',
          color: 'var(--on-surface)',
          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        },
      }}
      icons={{
        info: <AlertCircle className="h-4 w-4 text-primary" />,
        success: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
      }}
    />
  );
};

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-surface">
    <h1 className="text-9xl font-black text-primary/10 select-none">404</h1>
    <div className="relative -mt-20">
      <h2 className="text-3xl font-bold text-on-surface mb-2">Engineering Void</h2>
      <p className="text-on-surface-variant max-w-md mb-8">
        The coordinate you're looking for doesn't exist in this workspace. 
        It may have been archived or moved to a different branch.
      </p>
      <a 
        href="/" 
        className="inline-flex items-center justify-center px-8 py-3 rounded-xl primary-gradient text-white font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
      >
        Return to Dashboard
      </a>
    </div>
  </div>
);

const AppRoutes = () => {
  const { currentUser } = useAppContext();

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={currentUser ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={currentUser ? <Navigate to="/" replace /> : <SignUp />} />
        <Route path="/invite/accept" element={<AcceptInvite />} />

        {/* Root Route */}
        <Route 
          path="/" 
          element={
            currentUser ? (
              <Layout />
            ) : (
              <LandingPage />
            )
          }
        >
          {/* Authenticated Nested Routes */}
          {currentUser && (
            <>
              <Route index element={<Dashboard />} />
              <Route path="boards" element={<KanbanBoard />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="reports" element={<Reports />} />
              <Route path="team" element={<Team />} />
              <Route path="conversations" element={<Conversations />} />
              <Route path="settings" element={<Settings />} />
              <Route path="terms" element={<TermsOfService />} />
              <Route path="privacy" element={<PrivacyPolicy />} />
              <Route path="support" element={<Support />} />
              <Route path="features" element={<Features />} />
              <Route path="integrations" element={<Integrations />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="changelog" element={<Changelog />} />
              <Route path="about" element={<AboutUs />} />
              <Route path="careers" element={<Careers />} />
              <Route path="blog" element={<Blog />} />
              <Route path="security" element={<Security />} />
              <Route path="workflow" element={<Workflow />} />
              <Route path="cookies" element={<CookiePolicy />} />
            </>
          )}
        </Route>

        {/* Standalone routes for unauthenticated users */}
        {!currentUser && (
          <>
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/support" element={<Support />} />
            <Route path="/features" element={<Features />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/changelog" element={<Changelog />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/security" element={<Security />} />
            <Route path="/workflow" element={<Workflow />} />
            <Route path="/cookies" element={<CookiePolicy />} />
          </>
        )}

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default function App() {
  return (
    <AppProvider>
      <ToasterWrapper />
      <AppRoutes />
    </AppProvider>
  );
}
