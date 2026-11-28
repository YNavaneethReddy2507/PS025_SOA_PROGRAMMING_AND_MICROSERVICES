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
      setError('Please fill in all fields.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      await api.post('/auth/register', {
        username,
        email,
        password,
        role,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Registration failed";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-navy-800 rounded-3xl border border-navy-700/80 p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-electric-500 to-accent-purple flex items-center justify-center mx-auto mb-4 shadow-lg shadow-electric-500/25">
            <Gavel className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black text-white">Create an Account</h2>
          <p className="text-xs text-slate-400 mt-1">Join BidVelocity real-time bidding network</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. buyer 3"
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="buyer3@auction.com"
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1">Account Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('BUYER')}
                className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                  role === 'BUYER'
                    ? 'bg-electric-500/20 border-electric-500 text-electric-500'
                    : 'bg-navy-900 border-navy-700 text-slate-400'
                }`}
              >
                BUYER
              </button>
              <button
                type="button"
                onClick={() => setRole('SELLER')}
                className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                  role === 'SELLER'
                    ? 'bg-accent-purple/20 border-accent-purple text-accent-purple'
                    : 'bg-navy-900 border-navy-700 text-slate-400'
                }`}
              >
                SELLER
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-electric-500 hover:bg-electric-600 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-electric-500/25 transition flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 border-t border-navy-700/60 pt-4 text-center text-xs text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-electric-500 font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
