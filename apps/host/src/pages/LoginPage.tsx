import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth';

const inputClasses =
  'w-full rounded-lg border border-hairline bg-page px-3 py-2 text-sm outline-none transition-colors placeholder:text-ink-muted focus:border-accent focus:ring-2 focus:ring-accent/25';

export function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-base font-bold text-white">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">Shoply</span>
        </div>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-xl border border-hairline bg-surface p-6"
        >
          <div>
            <h1 className="text-base font-semibold">Sign in</h1>
            <p className="mt-0.5 text-sm text-ink-secondary">Access your store dashboard</p>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Username
            <input
              className={inputClasses}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="demo"
              autoComplete="username"
              autoFocus
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input
              className={inputClasses}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••"
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-critical-text">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-accent py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-ink-muted">Mock sign-in — use demo / demo</p>
      </div>
    </div>
  );
}
