import type { ReactNode } from 'react';
import { useAuth } from '../auth';
import type { Page } from '../types';

interface SidebarProps {
  current: Page;
  onNavigate: (page: Page) => void;
}

const NAV: { page: Page; label: string; icon: ReactNode }[] = [
  {
    page: 'orders',
    label: 'Orders',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4.5"
      >
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2 2h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57L22 7H5" />
      </svg>
    ),
  },
  {
    page: 'products',
    label: 'Products',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4.5"
      >
        <path d="M20.59 13.41 12 22l-8.59-8.59A2 2 0 0 1 3 12V4a1 1 0 0 1 1-1h8a2 2 0 0 1 1.41.59L22 12a2 2 0 0 1-1.41 1.41Z" />
        <circle cx="7.5" cy="7.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    page: 'payments',
    label: 'Payments',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4.5"
      >
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    ),
  },
];

export function Sidebar({ current, onNavigate }: SidebarProps) {
  const { user, logout } = useAuth();
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-hairline bg-surface">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
          S
        </span>
        <span className="text-base font-semibold tracking-tight">Shoply</span>
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map(({ page, label, icon }) => {
          const active = page === current;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-accent/10 text-accent-strong'
                  : 'text-ink-secondary hover:bg-ink/5 hover:text-ink'
              }`}
            >
              {icon}
              {label}
            </button>
          );
        })}
      </nav>
      {user && (
        <div className="mt-auto flex items-center gap-1 border-t border-hairline px-3 py-3">
          <button
            onClick={() => onNavigate('profile')}
            aria-current={current === 'profile' ? 'page' : undefined}
            title="Profile settings"
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors ${
              current === 'profile' ? 'bg-accent/10' : 'hover:bg-ink/5'
            }`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent-strong uppercase">
              {user.username.charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{user.name}</span>
              <span className="block truncate text-xs text-ink-muted">{user.email}</span>
            </span>
          </button>
          <button
            onClick={() => void logout()}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4.5"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
}
