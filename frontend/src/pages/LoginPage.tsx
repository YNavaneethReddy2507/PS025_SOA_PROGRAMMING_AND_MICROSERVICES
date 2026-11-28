import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Gavel, AlertCircle, ArrowRight } from 'lucide-react';
import { Button, Input, Card } from '../components/ui';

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
    <main className="min-h-[calc(100vh-3.5rem)] bg-background flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full bg-ivory text-black border border-box-border p-8 shadow-md rounded-lg">
        
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-md bg-cherry flex items-center justify-center mx-auto mb-3 text-ivory shadow-sm">
            <Gavel className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-black">Sign In to BidVelocity</h1>
          <p className="text-xs text-neutral-700 mt-1">Access your account, bidding ledger, and digital wallet</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-white border border-cherry text-cherry text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username or Email"
            required
            type="text"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            placeholder="e.g. buyer 1 or buyer1@auction.com"
          />

          <Input
            label="Password"
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              isLoading={loading}
              className="w-full gap-2 bg-cherry text-ivory hover:bg-cherry-hover font-semibold"
            >
              Sign In
              <ArrowRight className="w-4 h-4 text-ivory" aria-hidden="true" />
            </Button>
          </div>
        </form>

        <div className="mt-6 border-t border-box-border pt-4 text-center text-xs text-neutral-700">
          Don't have an account?{' '}
          <Link to="/register" className="text-black font-bold hover:underline">
            Register now
          </Link>
        </div>
      </Card>
    </main>
  );
};
