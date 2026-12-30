import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, Input } from '../components/ui';
import { Briefcase } from 'lucide-react';

export default function LoginPage() {
  const { login, demoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      const dest = location.state?.from || (user.role === 'admin' ? '/admin' : user.role === 'recruiter' ? '/recruiter' : '/dashboard');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const fill = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 flex items-center justify-center px-4 py-12 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-card border border-navy-100 p-8">
          <div className="flex items-center gap-2 justify-center">
            <span className="bg-navy-700 p-1.5 rounded-lg">
              <Briefcase className="h-5 w-5 text-white" />
            </span>
            <span className="font-display font-semibold text-lg text-navy-900">CareerConnect</span>
          </div>
          <h1 className="mt-6 text-center font-display text-2xl font-bold text-navy-900">Welcome back</h1>
          <p className="mt-1.5 text-center text-sm text-navy-500">Sign in to your account to continue</p>

          {error && (
            <div className="mt-5">
              <Alert kind="error">{error}</Alert>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Field label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Your password"
              />
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-navy-500">
            New to CareerConnect?{' '}
            <Link to="/register" className="font-semibold text-navy-700 hover:text-navy-500">
              Create an account
            </Link>
          </p>

          {demoMode && (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 leading-relaxed">
              <p className="font-semibold">Demo preview mode</p>
              <p className="mt-1">The backend is not connected yet. Use any sample account below with password123:</p>
              <div className="mt-2 grid gap-1.5">
                {[
                  ['Job seeker', 'seeker@careerconnect.dev'],
                  ['Recruiter', 'recruiter@careerconnect.dev'],
                  ['Admin', 'admin@careerconnect.dev'],
                ].map(([label, mail]) => (
                  <button
                    key={mail}
                    type="button"
                    onClick={() => fill(mail, 'password123')}
                    className="flex justify-between rounded-md bg-white/70 px-2.5 py-1.5 text-left hover:bg-white transition-colors"
                  >
                    <span className="font-medium">{label}</span>
                    <span className="text-amber-700">{mail}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2">Click an account to fill the form. Password: password123</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
