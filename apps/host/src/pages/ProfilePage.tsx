import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth';

const inputClasses =
  'w-full rounded-lg border border-hairline bg-page px-3 py-2 text-sm outline-none transition-colors placeholder:text-ink-muted focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:text-ink-muted disabled:opacity-60';

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfile({ name, email });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-hairline bg-surface p-6"
      >
        <div>
          <h2 className="text-base font-semibold">Profile</h2>
          <p className="mt-0.5 text-sm text-ink-secondary">How you appear in the dashboard</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Username
          <input className={inputClasses} type="text" value={user?.username ?? ''} disabled />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Full name
          <input
            className={inputClasses}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Email
          <input
            className={inputClasses}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-critical-text">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm text-good-text">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Saved
            </span>
          )}
        </div>
      </form>
      <div className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-surface p-6">
        <div>
          <p className="text-sm font-medium">Sign out</p>
          <p className="mt-0.5 text-xs text-ink-muted">End your session on this device</p>
        </div>
        <button
          onClick={() => void logout()}
          className="rounded-lg border border-critical/40 px-4 py-2 text-sm font-medium text-critical-text transition-colors hover:bg-critical/5"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
