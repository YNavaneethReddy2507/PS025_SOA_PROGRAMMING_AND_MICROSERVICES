import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Gavel, AlertCircle, ArrowRight, CheckCircle } from 'lucide-react';
import { Button, Input, Card } from '../components/ui';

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
    <main className="min-h-[calc(100vh-3.5rem)] bg-background flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full shadow-none border-border p-8">
        
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-md bg-cherry flex items-center justify-center mx-auto mb-3 text-ivory">
            <Gavel className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Create Account</h1>
          <p className="text-xs text-muted mt-1">Join BidVelocity real-time bidding network</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-cherry-50 border border-cherry-100 text-cherry text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            required
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. buyer 1"
          />

          <Input
            label="Email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="buyer1@auction.com"
          />

          <Input
            label="Password"
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">Account Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('BUYER')}
                className={`py-2 rounded-md text-xs font-medium border transition-colors ${
                  role === 'BUYER'
                    ? 'bg-cherry text-ivory border-cherry font-semibold'
                    : 'bg-background border-border text-muted hover:text-foreground'
                }`}
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => setRole('SELLER')}
                className={`py-2 rounded-md text-xs font-medium border transition-colors ${
                  role === 'SELLER'
                    ? 'bg-cherry text-ivory border-cherry font-semibold'
                    : 'bg-background border-border text-muted hover:text-foreground'
                }`}
              >
                Seller
              </button>
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              isLoading={loading}
              className="w-full gap-2"
            >
              Complete Registration
              <ArrowRight className="w-4 h-4 text-ivory" aria-hidden="true" />
            </Button>
          </div>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted">
          Already registered?{' '}
          <Link to="/login" className="text-cherry font-medium hover:underline">
            Sign In
          </Link>
        </div>
      </Card>
    </main>
  );
};
