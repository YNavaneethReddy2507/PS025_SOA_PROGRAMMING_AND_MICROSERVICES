import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Gavel, AlertCircle, ArrowRight } from 'lucide-react';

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
    <div className="min-h-[85vh] bg-background flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface rounded-md border border-border p-8 shadow-sm">
        
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-md bg-cherry flex items-center justify-center mx-auto mb-3 text-ivory">
            <Gavel className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Sign In to BidVelocity</h2>
          <p className="text-xs text-muted mt-1">Access your account, bidding ledger, and digital wallet</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-cherry-50 border border-cherry-100 text-cherry text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-foreground font-medium block mb-1.5">Username or Email</label>
            <input
              type="text"
              required
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
              placeholder="e.g. buyer 1 or buyer1@auction.com"
              className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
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
              className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md bg-cherry text-ivory font-medium text-sm hover:bg-cherry-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4 text-ivory" />
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="text-cherry font-medium hover:underline">
            Register now
          </Link>
        </div>
      </div>
    </div>
  );
};
