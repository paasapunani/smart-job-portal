import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, Input } from '../components/ui';
import { Briefcase, Building2, User as UserIcon } from 'lucide-react';

export default function RegisterPage() {
  const { register, demoMode } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'seeker' as 'seeker' | 'recruiter',
    companyName: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError('Password must contain at least one letter and one number');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    if (form.role === 'recruiter' && !form.companyName.trim()) {
      setError('Please enter your company name');
      return;
    }
    setBusy(true);
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        companyName: form.companyName.trim(),
      });
      navigate(user.role === 'recruiter' ? '/recruiter' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setBusy(false);
    }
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
          <h1 className="mt-6 text-center font-display text-2xl font-bold text-navy-900">Create your account</h1>
          <p className="mt-1.5 text-center text-sm text-navy-500">Join as a job seeker or a recruiter</p>

          {error && (
            <div className="mt-5">
              <Alert kind="error">{error}</Alert>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { value: 'seeker', label: 'Job seeker', icon: <UserIcon className="h-4 w-4" /> },
                  { value: 'recruiter', label: 'Recruiter', icon: <Building2 className="h-4 w-4" /> },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, role: opt.value }))}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    form.role === opt.value
                      ? 'border-navy-600 bg-navy-50 text-navy-800 ring-2 ring-navy-500/20'
                      : 'border-navy-200 text-navy-500 hover:border-navy-300'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>

            <Field label="Full name">
              <Input value={form.name} onChange={set('name')} required placeholder="Jane Developer" autoComplete="name" />
            </Field>
            {form.role === 'recruiter' && (
              <Field label="Company name">
                <Input value={form.companyName} onChange={set('companyName')} placeholder="Acme Corp" />
              </Field>
            )}
            <Field label="Email">
              <Input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com" autoComplete="email" />
            </Field>
            <Field label="Password" hint="At least 8 characters with a letter and a number">
              <Input type="password" value={form.password} onChange={set('password')} required autoComplete="new-password" placeholder="Create a password" />
            </Field>
            <Field label="Confirm password">
              <Input type="password" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" placeholder="Repeat your password" />
            </Field>

            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-navy-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-navy-700 hover:text-navy-500">
              Sign in
            </Link>
          </p>

          {demoMode && (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-800">
              Demo preview mode: registrations are stored in this browser only and cleared on reload.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
