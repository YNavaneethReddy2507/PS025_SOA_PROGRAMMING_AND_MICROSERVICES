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
      navigate('/dashboard');
    } else {
      setError('Invalid username/email or password.');
    }
  };

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-white border border-cream-border p-10 shadow-sm rounded-sm space-y-8">
        
        <div className="text-center space-y-2">
          <span className="font-serif text-2xl tracking-[0.25em] uppercase text-gold font-bold block">
            BidVelocity
          </span>
          <span className="text-[9px] tracking-[0.3em] uppercase text-neutral-400 font-medium block">
            Discover. Bid. Win.
          </span>
          <h1 className="font-serif text-2xl font-bold text-neutral-900 pt-3">Collector Sign In</h1>
          <p className="text-xs text-neutral-500">Access your digital escrow ledger and bidding portfolio</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-sm bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
              placeholder="e.g. NavaneethReddy or buyer 1"
              className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="border-t border-cream-border pt-6 text-center text-xs text-neutral-500">
          New to BidVelocity?{' '}
          <Link to="/register" className="text-neutral-900 font-bold hover:text-gold transition-colors">
            Register as a Collector
          </Link>
        </div>
      </div>
    </main>
  );
};
