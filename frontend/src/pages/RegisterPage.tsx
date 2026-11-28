import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { AlertCircle, ArrowRight, CheckCircle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await api.post('/auth/register', {
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Registration failed";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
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
          <h1 className="font-serif text-2xl font-bold text-neutral-900 pt-3">Register Account</h1>
          <p className="text-xs text-neutral-500">Join our exclusive distributed bidding network</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-sm bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. NavaneethReddy"
              className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collector@domain.com"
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

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
              Participation Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('BUYER')}
                className={`py-2.5 rounded-sm text-xs uppercase tracking-wider font-bold border transition-all ${
                  role === 'BUYER'
                    ? 'bg-midnight text-white border-midnight shadow-sm'
                    : 'bg-cream border-cream-border text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Bidder / Collector
              </button>
              <button
                type="button"
                onClick={() => setRole('SELLER')}
                className={`py-2.5 rounded-sm text-xs uppercase tracking-wider font-bold border transition-all ${
                  role === 'SELLER'
                    ? 'bg-midnight text-white border-midnight shadow-sm'
                    : 'bg-cream border-cream-border text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Consignor / Seller
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="border-t border-cream-border pt-6 text-center text-xs text-neutral-500">
          Already registered?{' '}
          <Link to="/login" className="text-neutral-900 font-bold hover:text-gold transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
};
