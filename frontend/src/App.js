import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import './styles/globals.css';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import StudentDashboard from './pages/student/StudentDashboard';
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import CreateEventPage from './pages/organizer/CreateEventPage';
import EditEventPage from './pages/organizer/EditEventPage';
import EventRegistrationsPage from './pages/organizer/EventRegistrationsPage';
import AdminPanel from './pages/admin/AdminPanel';
import NotFoundPage from './pages/NotFoundPage';

// Route guards
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
  if (user.role === 'organizer') return <Navigate to="/organizer/dashboard" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/panel" replace />;
  return <Navigate to="/events" replace />;
};

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      <p style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif' }}>Loading...</p>
    </div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#4ade80', secondary: 'transparent' } },
              error: { iconTheme: { primary: '#f87171', secondary: 'transparent' } },
            }}
          />

          {/* Background orbs */}
          <div className="orb orb-purple" />
          <div className="orb orb-cyan" />

          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />

            {/* Dashboard redirect */}
            <Route path="/dashboard" element={<PrivateRoute><DashboardRedirect /></PrivateRoute>} />

            {/* Student */}
            <Route path="/student/dashboard" element={<PrivateRoute roles={['student']}><StudentDashboard /></PrivateRoute>} />

            {/* Organizer */}
            <Route path="/organizer/dashboard" element={<PrivateRoute roles={['organizer']}><OrganizerDashboard /></PrivateRoute>} />
            <Route path="/organizer/events/create" element={<PrivateRoute roles={['organizer']}><CreateEventPage /></PrivateRoute>} />
            <Route path="/organizer/events/:id/edit" element={<PrivateRoute roles={['organizer']}><EditEventPage /></PrivateRoute>} />
            <Route path="/organizer/events/:id/registrations" element={<PrivateRoute roles={['organizer', 'admin']}><EventRegistrationsPage /></PrivateRoute>} />

            {/* Admin */}
            <Route path="/admin/panel" element={<PrivateRoute roles={['admin']}><AdminPanel /></PrivateRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
