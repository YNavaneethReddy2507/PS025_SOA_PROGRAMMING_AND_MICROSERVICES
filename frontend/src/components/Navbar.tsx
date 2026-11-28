import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet as WalletIcon, LogOut, Bell, User as UserIcon } from 'lucide-react';
import { formatINR } from '../utils/format';

export const Navbar: React.FC = () => {
  const { user, wallet, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-midnight/95 backdrop-blur-md border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

        {/* Brand Logo matching Canva prototype */}
        <Link to="/" className="flex flex-col group">
          <span className="font-serif text-xl tracking-[0.25em] uppercase text-gold font-bold group-hover:text-gold-light transition-colors">
            BidVelocity
          </span>
          <span className="text-[9px] tracking-[0.3em] uppercase text-white/70 font-sans font-medium mt-0.5">
            Discover. Bid. Win.
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-wider uppercase text-white/80">
          <Link
            to="/"
            className={`transition-colors hover:text-gold ${isActive('/') ? 'text-gold font-semibold' : ''}`}
          >
            Home
          </Link>
          <Link
            to="/auctions"
            className={`transition-colors hover:text-gold ${isActive('/auctions') ? 'text-gold font-semibold' : ''}`}
          >
            Explore Auctions
          </Link>
          {user && (
            <Link
              to="/dashboard"
              className={`transition-colors hover:text-gold ${isActive('/dashboard') ? 'text-gold font-semibold' : ''}`}
            >
              Dashboard
            </Link>
          )}
          <Link
            to="/create-auction"
            className={`transition-colors hover:text-gold ${isActive('/create-auction') ? 'text-gold font-semibold' : ''}`}
          >
            Sell With Us
          </Link>
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className={`transition-colors hover:text-gold ${isActive('/admin') ? 'text-gold font-semibold' : ''}`}
            >
              Admin
            </Link>
          )}
        </nav>

        {/* User / Auth section */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              {wallet && (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/40 bg-gold/15 text-gold text-xs font-mono font-bold">
                  <WalletIcon className="w-3.5 h-3.5 text-gold" />
                  <span>{formatINR(wallet.balance, 2)}</span>
                </div>
              )}

              <button
                className="p-2 text-white/70 hover:text-gold transition-colors"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
              </button>

              <Link
                to="/dashboard"
                className="flex items-center gap-2 p-1.5 rounded text-white/80 hover:text-gold transition-colors"
                title="My Account"
              >
                <UserIcon className="w-4 h-4" />
                <span className="text-xs font-semibold hidden sm:inline">{user.username}</span>
              </Link>

              <Link
                to="/create-auction"
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-white/30 text-white hover:border-gold hover:text-gold transition-colors rounded"
              >
                List an Item
              </Link>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 text-white/60 hover:text-red-400 transition-colors"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs tracking-wider uppercase font-semibold">
              <Link
                to="/login"
                className="px-3 py-2 text-white/80 hover:text-gold transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-gold hover:bg-gold-hover text-midnight font-bold rounded transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
