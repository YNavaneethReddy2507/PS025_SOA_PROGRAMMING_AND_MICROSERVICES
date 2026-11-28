import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    setError(null);
    setLoading(true);
    const success = await login(usernameOrEmail, password);
    setLoading(false);
    if (success) {
      try {
        const stored = JSON.parse(localStorage.getItem('user') || '{}');
        if (stored?.role === 'ADMIN') {
          navigate('/admin');
          return;
        }
      } catch {
        // fallback to dashboard
      }
      navigate('/dashboard');
    } else {
      setError('Invalid username/email or password.');
    }
  };

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6 py-16 text-black">
      <div className="max-w-md w-full bg-white border border-cream-border p-10 shadow-sm rounded-sm space-y-8">

        <div className="text-center space-y-2">
          <span className="font-serif text-2xl tracking-[0.25em] uppercase text-gold-dark font-bold block">
            BidVelocity
          </span>
          <span className="text-[9px] tracking-[0.3em] uppercase text-neutral-700 font-semibold block">
            Discover. Bid. Win.
          </span>
          <h1 className="font-serif text-3xl font-bold text-black pt-3">Collector Sign In</h1>
          <p className="text-xs text-neutral-700">Access your digital INR escrow ledger and bidding portfolio</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-sm bg-red-50 border border-red-300 text-red-800 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-black">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
              placeholder="e.g. Username (or) email"
              className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-black">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </div>
        </form>

        <div className="border-t border-cream-border pt-6 text-center text-xs text-neutral-700">
          New to BidVelocity?{' '}
          <Link
            to="/register"
            className="inline-block ml-1 px-3 py-1 rounded-sm bg-cream border border-cream-border text-black font-bold hover:bg-gold hover:border-gold-dark transition-colors"
          >
            Register as a Collector
          </Link>
        </div>
      </div>
    </main>
  );
};
