import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { AuctionsPage } from './pages/AuctionsPage';
import { AuctionDetailPage } from './pages/AuctionDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CreateAuctionPage } from './pages/CreateAuctionPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-cream text-black flex items-center justify-center px-6 py-20">
    <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-10 text-center space-y-4 shadow-sm">
      <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block">404</span>
      <h1 className="font-serif text-3xl font-bold text-black">Page Not Found</h1>
      <p className="text-xs text-neutral-700 leading-relaxed">
        The requested catalog lot or destination does not exist.
      </p>
      <Link
        to="/auctions"
        className="inline-block px-6 py-2.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold transition-colors"
      >
        Explore Auctions
      </Link>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-midnight text-neutral-100 flex flex-col font-sans selection:bg-gold selection:text-black overflow-x-hidden">
            <Navbar />
            <main className="flex-1 min-w-0 w-full">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auctions" element={<AuctionsPage />} />
                <Route path="/auctions/:id" element={<AuctionDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/create-auction" element={<ProtectedRoute><CreateAuctionPage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
