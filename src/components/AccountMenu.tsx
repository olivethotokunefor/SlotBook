import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Cloud, CloudOff, Download, LogOut, RefreshCw, Upload, User } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface AccountMenuProps {
  user: FirebaseUser | null;
  syncStatus: SyncStatus;
  firebaseReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onForceSync: () => void;
  onExport: () => void;
  onImport: () => void;
}

export function AccountMenu({
  user,
  syncStatus,
  firebaseReady,
  onSignIn,
  onSignOut,
  onForceSync,
  onExport,
  onImport,
}: AccountMenuProps) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSignIn}
          className="btn-secondary inline-flex h-10 items-center gap-2 px-3.5 text-sm cursor-pointer"
          title={
            firebaseReady
              ? 'Sign in with Google to sync across devices'
              : 'Firebase is not connected yet'
          }
        >
          <User className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden sm:inline">Sign in</span>
        </button>
      </div>
    );
  }

  const initial = (user.displayName || user.email || '?')[0].toUpperCase();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Account and sync menu"
          className="btn-secondary inline-flex h-10 items-center gap-2 px-2.5 text-sm cursor-pointer"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="h-6 w-6 rounded-full border border-shadow object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-shadow bg-accent font-mono text-xs font-bold text-accent-ink">
              {initial}
            </span>
          )}
          <span className="hidden items-center gap-1.5 font-mono text-[0.72rem] text-muted md:inline-flex">
            {syncStatus === 'syncing' && (
              <>
                <RefreshCw className="h-3 w-3 animate-spin" strokeWidth={2} aria-hidden="true" />
                <span>Syncing</span>
              </>
            )}
            {syncStatus === 'synced' && (
              <>
                <Cloud className="h-3.5 w-3.5 text-[#2F5D3A]" strokeWidth={2} aria-hidden="true" />
                <span>Synced</span>
              </>
            )}
            {syncStatus === 'error' && (
              <>
                <CloudOff className="h-3.5 w-3.5 text-[#A62D2D]" strokeWidth={2} aria-hidden="true" />
                <span>Offline</span>
              </>
            )}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[230px] rounded-[8px] border-[1.5px] border-shadow bg-surface p-1.5 shadow-[4px_4px_0_0_var(--shadow)]"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-ink">
              {user.displayName || 'Creator'}
            </p>
            <p className="truncate font-mono text-[0.72rem] text-muted">
              {user.email}
            </p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            onSelect={onForceSync}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Sync now</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={onExport}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Export JSON backup</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={onImport}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Import JSON backup</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            onSelect={onSignOut}
            className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-[#A62D2D] outline-none cursor-pointer data-[highlighted]:bg-bg"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Sign out</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
