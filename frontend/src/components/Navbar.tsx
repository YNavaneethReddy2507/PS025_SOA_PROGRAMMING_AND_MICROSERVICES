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
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-foreground hover:opacity-90 transition-opacity">
          <div className="w-8 h-8 rounded-md bg-cherry flex items-center justify-center text-ivory">
            <Gavel className="w-4 h-4" />
          </div>
          <span className="font-semibold text-base tracking-tight text-foreground">
            BidVelocity
          </span>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
          <Link to="/" className="hover:text-foreground transition-opacity">Home</Link>
          <Link to="/auctions" className="hover:text-foreground transition-opacity">Explore Auctions</Link>
          {user && (
            <Link to="/create-auction" className="flex items-center gap-1.5 hover:text-foreground transition-opacity">
              <Plus className="w-4 h-4 text-cherry" />
              Create Auction
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-1.5 text-cherry font-medium hover:opacity-90 transition-opacity">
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
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-md bg-background border border-border text-xs font-mono font-medium text-foreground">
                  <WalletIcon className="w-3.5 h-3.5 text-cherry" />
                  <span>${wallet.balance.toFixed(2)}</span>
                </div>
              )}
              
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-background hover:bg-surface border border-border text-xs text-foreground transition-opacity"
              >
                <UserIcon className="w-3.5 h-3.5 text-cherry" />
                <span className="font-medium">{user.username}</span>
                <span className="text-[10px] px-1 py-0.2 rounded border border-border text-muted font-mono">
                  {user.role}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-1.5 rounded-md bg-background hover:bg-surface text-muted hover:text-cherry border border-border transition-opacity"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <Link
                to="/login"
                className="px-3 py-1.5 font-medium text-muted hover:text-foreground transition-opacity"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 font-medium rounded-md bg-cherry text-ivory hover:bg-cherry-hover transition-colors"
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
