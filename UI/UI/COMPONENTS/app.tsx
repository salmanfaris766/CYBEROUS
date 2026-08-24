import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transfer from './pages/Transfer';

function AppContent() {
  const location = useLocation();
  const [cyberousEnabled, setCyberousEnabled] = useState(() => {
    const saved = localStorage.getItem('cyberous_enabled');
    return saved !== null ? saved !== 'false' : true;
  });

  useEffect(() => {
    localStorage.setItem('cyberous_enabled', cyberousEnabled.toString());
  }, [cyberousEnabled]);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/';

  const handleHistoryScroll = () => {
    const timelineEl = document.getElementById('dashboard-trust-timeline-card');
    if (timelineEl) {
      timelineEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div
      id="cyberous-shield-app-root"
      style={{
        minHeight: '100vh',
        position: 'relative',
      }}
    >
      {/* Show Navbar on all pages except Login */}
      {!isAuthPage && (
        <Navbar
          cyberousEnabled={cyberousEnabled}
          setCyberousEnabled={setCyberousEnabled}
          onHistoryClick={handleHistoryScroll}
        />
      )}

      <AnimatePresence mode="wait">
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={
              <Login
                cyberousEnabled={cyberousEnabled}
                setCyberousEnabled={setCyberousEnabled}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <Dashboard
                cyberousEnabled={cyberousEnabled}
              />
            }
          />
          <Route
            path="/transfer"
            element={
              <Transfer
                cyberousEnabled={cyberousEnabled}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
