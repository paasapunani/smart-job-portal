import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services';
import { Alert, Button, Field, Input, Textarea } from '../components/ui';
import { BadgeCheck, Plus, X } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser, demoMode } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    location: user?.location || '',
    bio: user?.bio || '',
    resumeUrl: user?.resumeUrl || '',
    companyName: user?.companyName || '',
  });
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s) && skills.length < 30) {
      setSkills((prev) => [...prev, s]);
    }
    setSkillInput('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    setBusy(true);
    try {
      await authService.updateProfile({ ...form, skills });
      await refreshUser();
      setSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile');
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-navy-50 animate-fade-in">
      <div className="bg-navy-950 text-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-navy-300 text-sm">Account settings</p>
          <h1 className="mt-1 font-display text-3xl font-bold">My profile</h1>
          <p className="mt-2 text-navy-200">Keep your details current so recruiters can find you.</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
        {saved && (
          <div className="mb-5">
            <Alert kind="success">Profile saved successfully.</Alert>
          </div>
        )}
        {error && (
          <div className="mb-5">
            <Alert kind="error">{error}</Alert>
          </div>
        )}
        {demoMode && (
          <div className="mb-5">
            <Alert kind="info">Demo preview mode: profile changes are stored in this browser only.</Alert>
          </div>
        )}

        <form onSubmit={submit} className="bg-white rounded-xl border border-navy-100 shadow-card p-6 sm:p-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name">
              <Input value={form.name} onChange={set('name')} required />
            </Field>
            <Field label="Email">
              <Input value={user.email} disabled />
            </Field>
            <Field label={user.role === 'recruiter' ? 'Your role / title' : 'Headline'}>
              <Input value={form.headline} onChange={set('headline')} placeholder={user.role === 'recruiter' ? 'e.g. Talent lead' : 'e.g. Full-stack developer'} />
            </Field>
            <Field label="Location">
              <Input value={form.location} onChange={set('location')} placeholder="City or Remote" />
            </Field>
            {user.role === 'recruiter' && (
              <Field label="Company name">
                <Input value={form.companyName} onChange={set('companyName')} />
              </Field>
            )}
            {user.role === 'seeker' && (
              <Field label="Resume link" hint="A public URL to your resume or portfolio">
                <Input type="url" value={form.resumeUrl} onChange={set('resumeUrl')} placeholder="https://..." />
              </Field>
            )}
          </div>

          <Field label="About you">
            <Textarea value={form.bio} onChange={set('bio')} rows={4} maxLength={2000} placeholder="A short professional summary" />
          </Field>

          {user.role === 'seeker' && (
            <div>
              <span className="mb-1.5 block text-sm font-medium text-navy-800">Skills</span>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="e.g. React"
                />
                <Button type="button" variant="secondary" onClick={addSkill}>
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full bg-navy-50 border border-navy-100 px-3 py-1 text-xs font-medium text-navy-700">
                      <BadgeCheck className="h-3 w-3 text-navy-500" />
                      {s}
                      <button type="button" onClick={() => setSkills((prev) => prev.filter((x) => x !== s))} aria-label={`Remove ${s}`}>
                        <X className="h-3 w-3 text-navy-400 hover:text-red-500 transition-colors" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
