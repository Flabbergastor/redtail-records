'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  AGE_CONFIRMATION_CHECKBOX_LABEL,
  AGE_CONFIRMATION_STATEMENT,
  BRAND_NAME,
  LOGO_ALT,
  LOGO_PATH,
} from '@/config/brand';
import { playUiClick } from '@/lib/gameAudio';
import { MAX_ALIAS_LENGTH } from '@/lib/privacy';
import { sanitizeNextPath } from '@/lib/routeGuard';

type AuthMode = 'signin' | 'signup';

export function LoginGateCard({ redirectTo }: { redirectTo?: string }) {
  const { signup, login } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{
    field?: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    playUiClick();
    setSubmitting(true);
    setError(null);

    try {
      const nextParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      const target = sanitizeNextPath(redirectTo ?? nextParam);

      if (mode === 'signup') {
        const res = await signup({
          fullName,
          username,
          email,
          password,
          ageConfirmed,
        });
        if (!res.ok) {
          setError({ field: res.field, message: res.error });
          return;
        }
        window.location.assign(target);
        return;
      }

      const res = await login({ identifier, password });
      if (!res.ok) {
        setError({ field: res.field, message: res.error });
        return;
      }
      window.location.assign(target);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12">
      <section
        aria-label="Detective Account Login Required"
        className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal shadow-[6px_6px_0_#282D2C] sm:p-7"
      >
        <div className="flex items-center gap-4">
          <div className="preserve-paper h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white p-1">
            <Image
              src={LOGO_PATH}
              alt={LOGO_ALT}
              width={64}
              height={64}
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral px-3 py-0.5 text-xs font-bold text-ink-charcoal">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cloud Sync &middot; Login Required</span>
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl">
              Detective Dashboard
            </h1>
            <p className="text-xs text-ink-charcoal/80">
              Sign in or create an account to unlock cases, story mode, arena, and dashboard (no email verification needed).
            </p>
          </div>
        </div>

        {/* Auth Mode Tabs */}
        <div
          role="tablist"
          aria-label="Account mode"
          className="mt-5 grid grid-cols-2 gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              playUiClick();
              setMode('signin');
              setError(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 text-xs font-extrabold uppercase transition-colors ${
              mode === 'signin'
                ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
            }`}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              playUiClick();
              setMode('signup');
              setError(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 text-xs font-extrabold uppercase transition-colors ${
              mode === 'signup'
                ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
            }`}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Create Account</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {mode === 'signup' ? (
            <>
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-sm font-bold text-ink-charcoal"
                >
                  Full Name (For Certificate)
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (error?.field === 'fullName') setError(null);
                    }}
                    placeholder="e.g. Jordan Mercer"
                    aria-invalid={error?.field === 'fullName'}
                    className={`block min-h-[44px] w-full rounded-xl border-2 bg-white pl-10 pr-3.5 py-2 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 ${
                      error?.field === 'fullName'
                        ? 'border-brand-rust'
                        : 'border-ink-charcoal'
                    }`}
                  />
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-brand-primary/35 bg-[#FAF0DC] px-2.5 py-1.5 text-[11px] font-bold text-brand-rust">
                  <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    The name you enter here will be the exact name printed on your Official Certificate.
                  </span>
                </p>
              </div>

              <div>
                <label
                  htmlFor="auth-username"
                  className="block text-sm font-bold text-ink-charcoal"
                >
                  Username
                </label>
                <div className="relative mt-1.5">
                  <UserCheck
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    maxLength={MAX_ALIAS_LENGTH}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error?.field === 'username') setError(null);
                    }}
                    placeholder="FoxSleuth24"
                    aria-invalid={error?.field === 'username'}
                    className={`block min-h-[44px] w-full rounded-xl border-2 bg-white pl-10 pr-3.5 py-2 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 ${
                      error?.field === 'username'
                        ? 'border-brand-rust'
                        : 'border-ink-charcoal'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-bold text-ink-charcoal"
                >
                  Email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error?.field === 'email') setError(null);
                    }}
                    placeholder="student@example.com"
                    aria-invalid={error?.field === 'email'}
                    className={`block min-h-[44px] w-full rounded-xl border-2 bg-white pl-10 pr-3.5 py-2 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 ${
                      error?.field === 'email'
                        ? 'border-brand-rust'
                        : 'border-ink-charcoal'
                    }`}
                  />
                </div>
                <p className="mt-1 text-[11px] font-medium text-ink-charcoal/70">
                  Instant login enabled (no email verification needed).
                </p>
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="auth-identifier"
                className="block text-sm font-bold text-ink-charcoal"
              >
                Email or Username
              </label>
              <div className="relative mt-1.5">
                <UserCheck
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                  aria-hidden="true"
                />
                <input
                  id="auth-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error?.field === 'identifier') setError(null);
                  }}
                  placeholder="Username or email address"
                  aria-invalid={error?.field === 'identifier'}
                  className={`block min-h-[44px] w-full rounded-xl border-2 bg-white pl-10 pr-3.5 py-2 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 ${
                    error?.field === 'identifier'
                      ? 'border-brand-rust'
                      : 'border-ink-charcoal'
                  }`}
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-bold text-ink-charcoal"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <KeyRound
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={
                  mode === 'signup' ? 'new-password' : 'current-password'
                }
                maxLength={72}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error?.field === 'password') setError(null);
                }}
                placeholder={
                  mode === 'signup' ? '6+ characters' : 'Enter password'
                }
                aria-invalid={error?.field === 'password'}
                className={`block min-h-[44px] w-full rounded-xl border-2 bg-white pl-10 pr-3.5 py-2 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55 ${
                  error?.field === 'password'
                    ? 'border-brand-rust'
                    : 'border-ink-charcoal'
                }`}
              />
            </div>
          </div>

          {mode === 'signup' ? (
            <div className="rounded-xl border-2 border-ink-charcoal bg-[#FAF0DC] p-3.5">
              <p className="text-xs leading-relaxed text-ink-charcoal/90">
                {AGE_CONFIRMATION_STATEMENT}
              </p>
              <label
                htmlFor="auth-age-check"
                className="mt-2.5 flex min-h-[40px] cursor-pointer items-center gap-2.5"
              >
                <input
                  id="auth-age-check"
                  name="ageConfirmed"
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => {
                    setAgeConfirmed(e.target.checked);
                    if (error?.field === 'ageConfirmed') setError(null);
                  }}
                  className="h-5 w-5 rounded border-2 border-ink-charcoal accent-brand-rust"
                />
                <span className="text-xs font-bold text-ink-charcoal sm:text-sm">
                  {AGE_CONFIRMATION_CHECKBOX_LABEL}
                </span>
              </label>
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-brand-rust bg-brand-rust/10 px-3.5 py-2.5 text-xs font-bold text-brand-rust"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{error.message}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="arcade-press flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white uppercase shadow-[0_3px_0_#282D2C] hover:bg-brand-rust disabled:opacity-60"
          >
            {mode === 'signup' ? (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Creating Account...'
                    : 'Create Account & Open Dashboard'}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-ink-charcoal/70">
          Cloud-saved progress &middot;{' '}
          <Link href="/legal" className="font-bold text-brand-rust underline">
            {BRAND_NAME} Privacy
          </Link>
        </p>
      </section>
    </div>
  );
}
