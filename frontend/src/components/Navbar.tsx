import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Gavel, Wallet as WalletIcon, LogOut, PlusCircle, ShieldAlert, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, wallet, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-navy-900/90 backdrop-blur-md border-b border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-white hover:opacity-90 transition">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-electric-500 to-accent-purple flex items-center justify-center shadow-lg shadow-electric-500/20">
            <Gavel className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-electric-500 bg-clip-text text-transparent">
              BidVelocity
            </span>
            <span className="hidden sm:block text-[10px] text-slate-400 font-medium tracking-wide">
              REAL-TIME AUCTIONS
            </span>
          </div>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to="/auctions" className="hover:text-white transition">Explore Auctions</Link>
          {user && (
            <Link to="/create-auction" className="flex items-center gap-1.5 hover:text-white transition">
              <PlusCircle className="w-4 h-4 text-electric-500" />
              Create Auction
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-1.5 text-accent-purple font-semibold hover:opacity-90 transition">
              <ShieldAlert className="w-4 h-4" />
              Admin Panel
            </Link>
          )}
        </nav>

        {/* User / Auth section */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {wallet && (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy-800 border border-navy-700 text-xs font-semibold text-emerald-400">
                  <WalletIcon className="w-3.5 h-3.5" />
                  <span>${wallet.balance.toFixed(2)}</span>
                </div>
              )}
              
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 border border-navy-700 text-xs text-white transition"
              >
                <UserIcon className="w-3.5 h-3.5 text-electric-500" />
                <span className="font-medium">{user.username}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-electric-500/20 text-electric-500 font-bold">
                  {user.role}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-lg bg-navy-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 border border-navy-700 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-electric-500 hover:bg-electric-600 text-white shadow-md shadow-electric-500/25 transition"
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
