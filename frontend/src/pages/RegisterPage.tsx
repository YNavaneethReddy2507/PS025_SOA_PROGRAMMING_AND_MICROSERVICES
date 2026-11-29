import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { extractApiErrorMessage } from '../utils/format';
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
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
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
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 sm:px-6 py-16 text-black">
      <div className="max-w-md w-full bg-white border border-cream-border p-6 sm:p-10 shadow-sm rounded-sm space-y-8">

        <div className="text-center space-y-2">
          <span className="font-serif text-2xl tracking-[0.25em] uppercase text-gold-dark font-bold block">
            BidVelocity
          </span>
          <span className="text-[9px] tracking-[0.3em] uppercase text-neutral-700 font-semibold block">
            Discover. Bid. Win.
          </span>
          <h1 className="font-serif text-3xl font-bold text-black pt-3">Register Account</h1>
          <p className="text-xs text-neutral-700">Join our exclusive distributed bidding network</p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-sm bg-red-50 border border-red-300 text-red-800 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div role="status" className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2 font-semibold">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="reg-username" className="block text-xs uppercase tracking-wider font-bold text-black">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              required
              minLength={3}
              maxLength={50}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. collector_raj"
              className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs uppercase tracking-wider font-bold text-black">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="collector@domain.com"
              className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-xs uppercase tracking-wider font-bold text-black">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs uppercase tracking-wider font-bold text-black">
              Participation Role
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('BUYER')}
                aria-pressed={role === 'BUYER'}
                className={`py-2.5 px-3 rounded-sm text-xs uppercase tracking-wider font-bold border transition-all ${role === 'BUYER'
                  ? 'bg-gold text-black border-gold-dark shadow-sm'
                  : 'bg-cream border-neutral-300 text-black hover:bg-neutral-200'
                  }`}
              >
                Bidder / Collector
              </button>
              <button
                type="button"
                onClick={() => setRole('SELLER')}
                aria-pressed={role === 'SELLER'}
                className={`py-2.5 px-3 rounded-sm text-xs uppercase tracking-wider font-bold border transition-all ${role === 'SELLER'
                  ? 'bg-gold text-black border-gold-dark shadow-sm'
                  : 'bg-cream border-neutral-300 text-black hover:bg-neutral-200'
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
              className="w-full py-3.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </div>
        </form>

        <div className="border-t border-cream-border pt-6 text-center text-xs text-neutral-700">
          Already registered?{' '}
          <Link
            to="/login"
            className="inline-block ml-1 px-3 py-1 rounded-sm bg-cream border border-cream-border text-black font-bold hover:bg-gold hover:border-gold-dark transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
