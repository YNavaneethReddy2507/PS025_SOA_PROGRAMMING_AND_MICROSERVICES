import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { WalletDepositRequestItem } from '../types';
import { Wallet as WalletIcon, LogOut, Bell, User as UserIcon, Menu, X } from 'lucide-react';
import { formatINR, formatBidDateTime } from '../utils/format';

export const Navbar: React.FC = () => {
  const { user, wallet, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentRequests, setRecentRequests] = useState<WalletDepositRequestItem[]>([]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user || !notifOpen) return;
    api.get('/payments/wallet/deposit-requests/me')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setRecentRequests(res.data.slice(0, 5));
        }
      })
      .catch(() => {});
  }, [user, notifOpen]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setNotifOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-midnight/95 backdrop-blur-md border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-2">

        {/* Brand Logo matching Canva prototype */}
        <Link to="/" className="flex flex-col group shrink-0 min-w-0">
          <span className="font-serif text-sm sm:text-xl tracking-[0.14em] sm:tracking-[0.25em] uppercase text-gold font-bold group-hover:text-gold-light transition-colors">
            BidVelocity
          </span>
          <span className="text-[7px] sm:text-[9px] tracking-[0.18em] sm:tracking-[0.3em] uppercase text-white/70 font-sans font-medium mt-0.5">
            Discover. Bid. Win.
          </span>
        </Link>

        {/* Center Navigation Links (desktop & large tablet) */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-medium tracking-wider uppercase text-white/80">
          <Link
            to="/"
            className={`transition-colors hover:text-gold whitespace-nowrap ${isActive('/') ? 'text-gold font-semibold' : ''}`}
          >
            Home
          </Link>
          <Link
            to="/auctions"
            className={`transition-colors hover:text-gold whitespace-nowrap ${isActive('/auctions') ? 'text-gold font-semibold' : ''}`}
          >
            Explore Auctions
          </Link>
          {user && (
            <Link
              to="/dashboard"
              className={`transition-colors hover:text-gold whitespace-nowrap ${isActive('/dashboard') ? 'text-gold font-semibold' : ''}`}
            >
              Dashboard
            </Link>
          )}
          <Link
            to="/create-auction"
            className={`transition-colors hover:text-gold whitespace-nowrap ${isActive('/create-auction') ? 'text-gold font-semibold' : ''}`}
          >
            Sell With Us
          </Link>
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className={`transition-colors hover:text-gold whitespace-nowrap ${isActive('/admin') ? 'text-gold font-semibold' : ''}`}
            >
              Admin
            </Link>
          )}
        </nav>

        {/* User / Auth section + Mobile Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-3 relative">
              {wallet && (
                <Link
                  to="/dashboard"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-gold/40 bg-gold/15 text-gold text-xs font-mono font-bold hover:bg-gold/25 transition-colors"
                  title="Digital Purse Balance"
                >
                  <WalletIcon className="w-3.5 h-3.5 text-gold" />
                  <span>{formatINR(wallet.balance, 2)}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="p-2 text-white/75 hover:text-gold transition-colors rounded"
                title="Wallet & Activity Notifications"
                aria-label="Toggle notifications"
                aria-expanded={notifOpen}
              >
                <Bell className="w-4 h-4" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-72 bg-white text-black border border-cream-border rounded-sm shadow-xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-cream-border pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                      Wallet Request Activity
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Close notifications"
                      className="text-neutral-600 hover:text-black"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {recentRequests.length === 0 ? (
                    <p className="text-xs text-neutral-700 py-2">No recent wallet deposit requests.</p>
                  ) : (
                    <ul className="space-y-2 max-h-60 overflow-y-auto text-xs">
                      {recentRequests.map((req) => (
                        <li key={req.id} className="p-2 bg-cream rounded-sm border border-cream-border space-y-0.5">
                          <div className="flex justify-between font-bold">
                            <span>{formatINR(req.amount, 2)}</span>
                            <span
                              className={
                                req.status === 'APPROVED'
                                  ? 'text-emerald-700'
                                  : req.status === 'REJECTED'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                              }
                            >
                              {req.status}
                            </span>
                          </div>
                          <div className="text-[10px] text-neutral-700">{formatBidDateTime(req.createdAt)}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setNotifOpen(false)}
                    className="block w-full text-center py-2 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-[10px] uppercase tracking-wider font-bold rounded-sm"
                  >
                    Open Wallet &amp; Ledger
                  </Link>
                </div>
              )}

              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 p-1.5 rounded text-white/85 hover:text-gold transition-colors"
                title="My Account"
              >
                <UserIcon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold hidden md:inline max-w-[120px] truncate">{user.username}</span>
              </Link>

              <Link
                to="/create-auction"
                className="hidden sm:inline-flex items-center px-3 py-2 text-xs uppercase tracking-wider font-semibold border border-white/30 text-white hover:border-gold hover:text-gold transition-colors rounded whitespace-nowrap"
              >
                List an Item
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="p-2 text-white/70 hover:text-red-400 transition-colors"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-3 text-[11px] sm:text-xs tracking-wider uppercase font-semibold">
              <Link
                to="/login"
                className="px-2 sm:px-3 py-2 text-white/85 hover:text-gold transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-block px-3 sm:px-4 py-2 bg-gold hover:bg-gold-hover text-black rounded transition-colors shadow-sm font-bold whitespace-nowrap"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-white/80 hover:text-gold transition-colors rounded border border-white/15"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden bg-midnight-dark border-t border-white/10 px-6 py-5 space-y-3 text-xs uppercase tracking-wider font-semibold"
        >
          {user && wallet && (
            <div className="flex items-center justify-between px-3 py-2 rounded border border-gold/40 bg-gold/10 text-gold font-mono">
              <span>Purse Balance</span>
              <span className="font-bold">{formatINR(wallet.balance, 2)}</span>
            </div>
          )}
          <Link to="/" className="block py-2 text-white/90 hover:text-gold">Home</Link>
          <Link to="/auctions" className="block py-2 text-white/90 hover:text-gold">Explore Auctions</Link>
          {user && <Link to="/dashboard" className="block py-2 text-white/90 hover:text-gold">Dashboard &amp; Purse</Link>}
          <Link to="/create-auction" className="block py-2 text-white/90 hover:text-gold">Sell With Us</Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="block py-2 text-gold font-bold">Admin Control Center</Link>
          )}
          {!user && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
              <Link to="/login" className="px-4 py-2 border border-white/25 rounded text-white hover:border-gold">Sign In</Link>
              <Link to="/register" className="px-4 py-2 bg-gold text-black rounded font-bold">Register</Link>
            </div>
          )}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left py-2 text-red-400 hover:text-red-300"
            >
              Sign Out ({user.username})
            </button>
          )}
        </nav>
      )}
    </header>
  );
};
