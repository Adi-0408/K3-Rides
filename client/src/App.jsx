import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import ProtectedLayout from './layouts/ProtectedLayout';

// Public Pages
import Home from './pages/public/Home';

// Protected Customer Pages
import Dashboard from './pages/customer/Dashboard';
import MyBookings from './pages/customer/MyBookings';
import BookingHistory from './pages/customer/BookingHistory';
import PaymentsInvoices from './pages/customer/PaymentsInvoices';
import NotificationsPage from './pages/customer/NotificationsPage';
import Profile from './pages/customer/Profile';

// Admin Pages & Guard
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRoute from './components/common/AdminRoute';

// Driver Dashboard
import DriverDashboard from './pages/driver/DriverDashboard';

// Guarantee that page refresh always opens Home Page from the top
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Disable browser default scroll restoration so it never jumps on reload
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Check if this was a reload/refresh
    const navEntries = typeof performance !== 'undefined' ? performance.getEntriesByType('navigation') : [];
    const isReload = navEntries.length > 0 && navEntries[0].type === 'reload';

    if (isReload && pathname === '/') {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Pages with Standard Header & Footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          {/* Section links redirect to single landing page anchors */}
          <Route path="/how-it-works" element={<Navigate to="/#how-it-works" replace />} />
          <Route path="/for-customers" element={<Navigate to="/#for-customers" replace />} />
          <Route path="/for-drivers" element={<Navigate to="/#for-drivers" replace />} />
          <Route path="/trust-verification" element={<Navigate to="/#trust-verification" replace />} />
          <Route path="/truck-routes" element={<Navigate to="/#truck-routes" replace />} />

          {/* Replace old previous website pages with redirects to single Landing Page sections */}
          <Route path="/trucks" element={<Navigate to="/#for-customers" replace />} />
          <Route path="/book" element={<Navigate to="/#for-customers" replace />} />
          <Route path="/shared-routes" element={<Navigate to="/#truck-routes" replace />} />
          <Route path="/calculator" element={<Navigate to="/#for-customers" replace />} />
          <Route path="/track" element={<Navigate to="/#for-customers" replace />} />
          <Route path="/support" element={<Navigate to="/#trust-verification" replace />} />
          <Route path="/reviews" element={<Navigate to="/#trust-verification" replace />} />
          <Route path="/login" element={<Navigate to="/#download-app" replace />} />
          <Route path="/register" element={<Navigate to="/#download-app" replace />} />
        </Route>

      {/* Protected Customer Panel Pages with Fixed Desktop Sidebar */}
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/history" element={<BookingHistory />} />
        <Route path="/payments" element={<PaymentsInvoices />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Admin Panel Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      {/* Driver Panel Routes */}
      <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
      <Route path="/driver/dashboard" element={<DriverDashboard />} />
      <Route path="/driver/post-truck" element={<DriverDashboard />} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}

export default App;
