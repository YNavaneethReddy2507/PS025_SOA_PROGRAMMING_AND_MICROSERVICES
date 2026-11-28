import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Gavel, AlertCircle, ArrowRight, CheckCircle } from 'lucide-react';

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
    <div className="min-h-[85vh] bg-background flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface rounded-md border border-border p-8">
        
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-md bg-accent flex items-center justify-center mx-auto mb-3 text-white">
            <Gavel className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Create Account</h2>
          <p className="text-xs text-muted mt-1">Join BidVelocity real-time bidding network</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-background border border-red-300 text-red-600 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-md bg-background border border-emerald-300 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-foreground font-medium block mb-1.5">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. buyer 1"
              className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
            />
          </div>

          <div>
            <label className="text-xs text-foreground font-medium block mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="buyer1@auction.com"
              className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
            />
          </div>

          <div>
            <label className="text-xs text-foreground font-medium block mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
            />
          </div>

          <div>
            <label className="text-xs text-foreground font-medium block mb-1.5">Account Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('BUYER')}
                className={`py-2 rounded-md text-xs font-medium border transition-opacity ${
                  role === 'BUYER'
                    ? 'bg-foreground text-background border-foreground font-semibold'
                    : 'bg-background border-border text-muted hover:text-foreground'
                }`}
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => setRole('SELLER')}
                className={`py-2 rounded-md text-xs font-medium border transition-opacity ${
                  role === 'SELLER'
                    ? 'bg-foreground text-background border-foreground font-semibold'
                    : 'bg-background border-border text-muted hover:text-foreground'
                }`}
              >
                Seller
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-accent text-white font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          Already registered?{' '}
          <Link to="/login" className="text-foreground font-medium hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
