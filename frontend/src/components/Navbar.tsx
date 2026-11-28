import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Gavel, Wallet as WalletIcon, LogOut, Plus, ShieldAlert, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, wallet, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-cherry border-b border-ivory/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-ivory hover:opacity-90 transition-opacity">
          <div className="w-8 h-8 rounded-md bg-ivory flex items-center justify-center text-black">
            <Gavel className="w-4 h-4" />
          </div>
          <span className="font-bold text-base tracking-tight text-ivory">
            BidVelocity
          </span>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ivory/90">
          <Link to="/" className="hover:text-ivory transition-opacity">Home</Link>
          <Link to="/auctions" className="hover:text-ivory transition-opacity">Explore Auctions</Link>
          {user && (
            <Link to="/create-auction" className="flex items-center gap-1.5 hover:text-ivory transition-opacity">
              <Plus className="w-4 h-4 text-ivory" />
              Create Auction
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-1.5 text-ivory font-semibold hover:opacity-90 transition-opacity">
              <ShieldAlert className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* User / Auth section */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {wallet && (
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-md bg-ivory text-black text-xs font-mono font-bold shadow-sm">
                  <WalletIcon className="w-3.5 h-3.5 text-black" />
                  <span>${wallet.balance.toFixed(2)}</span>
                </div>
              )}
              
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-ivory text-black text-xs font-medium hover:bg-ivory/90 transition-opacity shadow-sm"
              >
                <UserIcon className="w-3.5 h-3.5 text-black" />
                <span className="font-semibold">{user.username}</span>
                <span className="text-[10px] px-1 py-0.2 rounded border border-black/20 text-black font-mono">
                  {user.role}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-1.5 rounded-md bg-ivory text-black hover:bg-ivory/90 transition-opacity shadow-sm"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <Link
                to="/login"
                className="px-3 py-1.5 font-medium text-ivory hover:opacity-90 transition-opacity"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 font-semibold rounded-md bg-ivory text-black hover:bg-ivory/90 transition-opacity shadow-sm"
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
