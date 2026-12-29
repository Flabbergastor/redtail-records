'use client';

import Link from 'next/link';
import { AlertCircle, CheckCircle2, LogIn, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

export function DeleteAccountSection() {
  const { user, isLoading, deleteAccount } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletedDone, setDeletedDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!confirmOpen) return;
    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        setConfirmOpen(false);
        setConfirmText('');
        setError(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOpen, submitting]);

  const isConfirmedMatch = confirmText.trim().toUpperCase() === 'DELETE';

  const handleConfirmDelete = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isConfirmedMatch || submitting) return;

    setSubmitting(true);
    setError(null);
    const result = await deleteAccount(confirmText);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setConfirmOpen(false);
    setConfirmText('');
    setDeletedDone(true);
  };

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Checking account status"
        className="space-y-3 rounded-xl border-2 border-ink-charcoal/20 bg-surface-cream p-4"
      >
        <div className="h-4 w-48 animate-pulse rounded bg-ink-charcoal/15" />
        <div className="h-11 w-60 animate-pulse rounded-xl bg-ink-charcoal/15" />
      </div>
    );
  }

  if (deletedDone) {
    return (
      <div
        role="status"
        className="space-y-3 rounded-xl border-2 border-semantic-verified bg-surface-cream p-4"
      >
        <p className="flex items-start gap-2 text-sm font-bold text-semantic-verified">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Your Supabase account, cloud-synced progress, session cookies, and local browser cache have been permanently deleted.
          </span>
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-ink-charcoal bg-surface-paper px-5 py-2.5 text-sm font-bold text-ink-charcoal transition-colors hover:bg-ink-charcoal hover:text-surface-paper"
        >
          Return to Home Screen
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border-2 border-ink-charcoal/25 bg-surface-cream p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-ink-charcoal">
          Sign in to permanently delete your Supabase account, certificate name, email address, and cloud-synced progress.
        </p>
        <Link
          href="/login?next=/legal"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-rust"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>Sign In to Manage Account Deletion</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border-2 border-brand-rust/60 bg-surface-cream p-4">
      <div className="space-y-1">
        <p className="text-sm font-bold text-ink-charcoal">
          Signed in as <span className="font-mono">{user.username}</span> ({user.email})
        </p>
        <p className="text-xs leading-relaxed text-ink-charcoal/85">
          Permanent deletion immediately removes your Supabase Auth record, certificate name, email address, cloud-synced progress, cosmetics, and local browser cache. This action cannot be undone.
        </p>
      </div>

      {!confirmOpen ? (
        <button
          type="button"
          onClick={() => {
            setConfirmOpen(true);
            setError(null);
          }}
          className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#8B2F22]"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Delete Account Permanently</span>
        </button>
      ) : (
        <form
          onSubmit={handleConfirmDelete}
          noValidate
          className="space-y-3 rounded-xl border-2 border-brand-rust bg-surface-paper p-4"
        >
          <div>
            <label
              htmlFor="delete-account-confirmation"
              className="block text-sm font-bold text-ink-charcoal"
            >
              Type <span className="font-mono text-brand-rust">DELETE</span> to confirm permanent account deletion
            </label>
            <input
              ref={inputRef}
              id="delete-account-confirmation"
              name="confirmation"
              type="text"
              autoComplete="off"
              value={confirmText}
              onChange={(event) => {
                setConfirmText(event.target.value);
                if (error) setError(null);
              }}
              placeholder="DELETE"
              disabled={submitting}
              aria-describedby="delete-account-hint"
              className="mt-2 block min-h-[44px] w-full max-w-xs rounded-xl border-2 border-ink-charcoal bg-white px-3.5 py-2 font-mono text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 disabled:opacity-60"
            />
            <p
              id="delete-account-hint"
              className="mt-1 text-xs text-ink-charcoal/80"
            >
              Press Escape or Cancel to keep your account.
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-brand-rust bg-brand-rust/10 px-3 py-2 text-xs font-bold text-brand-rust"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={!isConfirmedMatch || submitting}
              className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#8B2F22] disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting ? 'Deleting Account...' : 'Confirm Permanent Deletion'}
              </span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setConfirmOpen(false);
                setConfirmText('');
                setError(null);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-paper px-5 py-2.5 text-sm font-bold text-ink-charcoal transition-colors hover:bg-surface-cream disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
