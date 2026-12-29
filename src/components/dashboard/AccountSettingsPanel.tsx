'use client';

import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Mail,
  RotateCcw,
  Settings,
  Trash2,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DeleteAccountSection } from '@/components/legal/DeleteAccountSection';
import { useAuth } from '@/components/providers/AuthProvider';
import { playUiClick } from '@/lib/gameAudio';
import { MAX_ALIAS_LENGTH } from '@/lib/privacy';

type SettingsTab = 'profile' | 'password' | 'delete';

export function AccountSettingsPanel() {
  const { user, updateProfile, changePassword, clearAccountProgress } =
    useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  // Profile state (null draft falls back to latest saved user value)
  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null);
  const [usernameDraft, setUsernameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<{
    field?: string;
    message: string;
  } | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<{
    field?: string;
    message: string;
  } | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Clear progress state
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearingProgress, setClearingProgress] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const [clearSuccess, setClearSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmClearOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !clearingProgress) {
        setConfirmClearOpen(false);
        setClearError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmClearOpen, clearingProgress]);

  if (!user) return null;

  const fullName = fullNameDraft ?? user.fullName;
  const username = usernameDraft ?? user.username;
  const email = emailDraft ?? user.email;

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (profileSaving) return;
    playUiClick();
    setProfileSaving(true);
    setProfileError(null);
    setProfileSuccess(null);

    const res = await updateProfile({ fullName, username, email });
    setProfileSaving(false);

    if (!res.ok) {
      setProfileError({ field: res.field, message: res.error });
      return;
    }

    setFullNameDraft(null);
    setUsernameDraft(null);
    setEmailDraft(null);
    setProfileSuccess(
      'Profile updated. Your certificate name, username, and email are now saved.',
    );
  };

  const handleSavePassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (passwordSaving) return;
    playUiClick();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError({
        field: 'confirmPassword',
        message: 'New passwords do not match.',
      });
      return;
    }

    setPasswordSaving(true);
    const res = await changePassword({ currentPassword, newPassword });
    setPasswordSaving(false);

    if (!res.ok) {
      setPasswordError({ field: res.field, message: res.error });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordSuccess('Password updated. Your session remains active.');
  };

  const handleClearProgress = async () => {
    if (clearingProgress) return;
    playUiClick();
    setClearingProgress(true);
    setClearError(null);
    setClearSuccess(null);

    const res = await clearAccountProgress();
    setClearingProgress(false);

    if (!res.ok) {
      setClearError(res.error);
      return;
    }

    setConfirmClearOpen(false);
    setClearSuccess(
      'Saved case progress, XP, cosmetics, and local drafts have been deleted. Your login account is still active.',
    );
  };

  return (
    <section
      id="account-settings"
      aria-label="Account Settings"
      className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal shadow-[4px_4px_0_#282D2C] sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-ink-charcoal sm:text-2xl">
            <Settings className="h-5 w-5 text-brand-rust" aria-hidden="true" />
            <span>Account Settings</span>
          </h2>
          <p className="mt-0.5 text-xs text-ink-charcoal/80 sm:text-sm">
            Edit your certificate name, username, or email, change your
            password, or delete saved data and your account.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Account settings sections"
        className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          onClick={() => {
            playUiClick();
            setActiveTab('profile');
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'profile'
              ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
              : 'border-ink-charcoal/25 bg-surface-cream text-ink-charcoal hover:border-ink-charcoal'
          }`}
        >
          <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Edit Profile</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'password'}
          onClick={() => {
            playUiClick();
            setActiveTab('password');
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'password'
              ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
              : 'border-ink-charcoal/25 bg-surface-cream text-ink-charcoal hover:border-ink-charcoal'
          }`}
        >
          <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Change Password</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'delete'}
          onClick={() => {
            playUiClick();
            setActiveTab('delete');
          }}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
            activeTab === 'delete'
              ? 'border-brand-rust bg-brand-rust text-white'
              : 'border-brand-rust/40 bg-surface-cream text-brand-rust hover:border-brand-rust'
          }`}
        >
          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Delete Data &amp; Account</span>
        </button>
      </div>

      {/* Tab 1: Edit Profile */}
      {activeTab === 'profile' ? (
        <form
          onSubmit={handleSaveProfile}
          noValidate
          className="mt-5 space-y-4 rounded-xl border border-ink-charcoal/20 bg-surface-cream/60 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="settings-fullname"
                className="block text-sm font-bold text-ink-charcoal"
              >
                Full Name (Certificate Name)
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                  aria-hidden="true"
                />
                <input
                  id="settings-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  maxLength={60}
                  value={fullName}
                  onChange={(event) => {
                    setFullNameDraft(event.target.value);
                    if (profileError?.field === 'fullName') setProfileError(null);
                    if (profileSuccess) setProfileSuccess(null);
                  }}
                  aria-invalid={profileError?.field === 'fullName'}
                  className={`block min-h-[44px] w-full rounded-xl border-2 bg-white py-2 pl-10 pr-3.5 text-sm text-ink-charcoal ${
                    profileError?.field === 'fullName'
                      ? 'border-brand-rust'
                      : 'border-ink-charcoal'
                  }`}
                />
              </div>
              <p className="mt-1 text-xs text-ink-charcoal/75">
                Printed directly on your Official Certificate.
              </p>
            </div>

            <div>
              <label
                htmlFor="settings-username"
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
                  id="settings-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  maxLength={MAX_ALIAS_LENGTH}
                  value={username}
                  onChange={(event) => {
                    setUsernameDraft(event.target.value);
                    if (profileError?.field === 'username') setProfileError(null);
                    if (profileSuccess) setProfileSuccess(null);
                  }}
                  aria-invalid={profileError?.field === 'username'}
                  className={`block min-h-[44px] w-full rounded-xl border-2 bg-white py-2 pl-10 pr-3.5 text-sm text-ink-charcoal ${
                    profileError?.field === 'username'
                      ? 'border-brand-rust'
                      : 'border-ink-charcoal'
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="max-w-lg">
            <label
              htmlFor="settings-email"
              className="block text-sm font-bold text-ink-charcoal"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/55"
                aria-hidden="true"
              />
              <input
                id="settings-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmailDraft(event.target.value);
                  if (profileError?.field === 'email') setProfileError(null);
                  if (profileSuccess) setProfileSuccess(null);
                }}
                aria-invalid={profileError?.field === 'email'}
                className={`block min-h-[44px] w-full rounded-xl border-2 bg-white py-2 pl-10 pr-3.5 text-sm text-ink-charcoal ${
                  profileError?.field === 'email'
                    ? 'border-brand-rust'
                    : 'border-ink-charcoal'
                }`}
              />
            </div>
            <p className="mt-1 text-xs text-ink-charcoal/75">
              Email updates apply right away (no verification link required).
            </p>
          </div>

          {profileError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-brand-rust bg-brand-rust/10 px-3.5 py-2.5 text-xs font-bold text-brand-rust"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{profileError.message}</span>
            </p>
          ) : null}

          {profileSuccess ? (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-semantic-verified bg-surface-paper px-3.5 py-2.5 text-xs font-bold text-semantic-verified"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{profileSuccess}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={profileSaving}
            className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-rust disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}
            </span>
          </button>
        </form>
      ) : null}

      {/* Tab 2: Change Password */}
      {activeTab === 'password' ? (
        <form
          onSubmit={handleSavePassword}
          noValidate
          className="mt-5 max-w-lg space-y-4 rounded-xl border border-ink-charcoal/20 bg-surface-cream/60 p-4 sm:p-5"
        >
          <div>
            <label
              htmlFor="settings-current-password"
              className="block text-sm font-bold text-ink-charcoal"
            >
              Current Password
            </label>
            <input
              id="settings-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              maxLength={72}
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
                if (passwordError?.field === 'currentPassword') {
                  setPasswordError(null);
                }
                if (passwordSuccess) setPasswordSuccess(null);
              }}
              aria-invalid={passwordError?.field === 'currentPassword'}
              className={`mt-1.5 block min-h-[44px] w-full rounded-xl border-2 bg-white px-3.5 py-2 text-sm text-ink-charcoal ${
                passwordError?.field === 'currentPassword'
                  ? 'border-brand-rust'
                  : 'border-ink-charcoal'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="settings-new-password"
              className="block text-sm font-bold text-ink-charcoal"
            >
              New Password (6+ characters)
            </label>
            <input
              id="settings-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              maxLength={72}
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                if (passwordError?.field === 'newPassword') {
                  setPasswordError(null);
                }
                if (passwordSuccess) setPasswordSuccess(null);
              }}
              aria-invalid={passwordError?.field === 'newPassword'}
              className={`mt-1.5 block min-h-[44px] w-full rounded-xl border-2 bg-white px-3.5 py-2 text-sm text-ink-charcoal ${
                passwordError?.field === 'newPassword'
                  ? 'border-brand-rust'
                  : 'border-ink-charcoal'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="settings-confirm-password"
              className="block text-sm font-bold text-ink-charcoal"
            >
              Confirm New Password
            </label>
            <input
              id="settings-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              maxLength={72}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                if (passwordError?.field === 'confirmPassword') {
                  setPasswordError(null);
                }
                if (passwordSuccess) setPasswordSuccess(null);
              }}
              aria-invalid={passwordError?.field === 'confirmPassword'}
              className={`mt-1.5 block min-h-[44px] w-full rounded-xl border-2 bg-white px-3.5 py-2 text-sm text-ink-charcoal ${
                passwordError?.field === 'confirmPassword'
                  ? 'border-brand-rust'
                  : 'border-ink-charcoal'
              }`}
            />
          </div>

          {passwordError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-brand-rust bg-brand-rust/10 px-3.5 py-2.5 text-xs font-bold text-brand-rust"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{passwordError.message}</span>
            </p>
          ) : null}

          {passwordSuccess ? (
            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-semantic-verified bg-surface-paper px-3.5 py-2.5 text-xs font-bold text-semantic-verified"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{passwordSuccess}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={passwordSaving}
            className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-rust disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>
              {passwordSaving ? 'Updating Password...' : 'Update Password'}
            </span>
          </button>
        </form>
      ) : null}

      {/* Tab 3: Delete Data & Account */}
      {activeTab === 'delete' ? (
        <div className="mt-5 space-y-5">
          <div className="space-y-3 rounded-xl border-2 border-ink-charcoal/25 bg-surface-cream p-4">
            <div>
              <h3 className="font-display text-base font-bold text-ink-charcoal">
                Delete Saved Progress (Cloud + Local)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-charcoal/85 sm:text-sm">
                Erases your solved cases, XP, Detective Locker cosmetics, and
                saved drafts from Supabase and this browser while keeping your
                login account active.
              </p>
            </div>

            {clearError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-brand-rust bg-brand-rust/10 px-3 py-2 text-xs font-bold text-brand-rust"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{clearError}</span>
              </p>
            ) : null}

            {clearSuccess ? (
              <p
                role="status"
                className="flex items-start gap-2 rounded-lg border border-semantic-verified bg-surface-paper px-3 py-2 text-xs font-bold text-semantic-verified"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{clearSuccess}</span>
              </p>
            ) : null}

            {!confirmClearOpen ? (
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setConfirmClearOpen(true);
                  setClearError(null);
                  setClearSuccess(null);
                }}
                className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-paper px-4 py-2 text-sm font-bold text-ink-charcoal transition-colors hover:bg-ink-charcoal hover:text-surface-paper"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Delete Saved Progress</span>
              </button>
            ) : (
              <div className="flex flex-col gap-3 rounded-xl border-2 border-brand-rust bg-surface-paper p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-bold text-ink-charcoal sm:text-sm">
                  Erase all cloud and local case progress? (Press Escape or
                  Cancel to keep it.)
                </p>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={clearingProgress}
                    onClick={() => void handleClearProgress()}
                    className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand-rust px-4 py-2 text-xs font-bold text-white hover:bg-[#8B2F22] disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {clearingProgress
                        ? 'Deleting...'
                        : 'Confirm Delete Progress'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={clearingProgress}
                    onClick={() => {
                      setConfirmClearOpen(false);
                      setClearError(null);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-surface-paper px-4 py-2 text-xs font-bold text-ink-charcoal hover:bg-surface-cream disabled:opacity-50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              Permanently Delete Account
            </h3>
            <DeleteAccountSection />
          </div>
        </div>
      ) : null}
    </section>
  );
}
