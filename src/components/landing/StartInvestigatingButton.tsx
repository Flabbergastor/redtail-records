'use client';

import { ArrowRight, LogIn, Play } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { playUiClick } from '@/lib/gameAudio';

export function StartInvestigatingButton() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const handleClick = () => {
    playUiClick();
    if (user) {
      router.push('/cases');
      return;
    }
    router.push('/login?next=%2Fcases');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="arcade-press group inline-flex min-h-[58px] items-center justify-center gap-3 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-7 py-3.5 font-display text-lg font-extrabold tracking-tight text-white shadow-[0_4px_0_#282D2C] hover:bg-brand-rust active:translate-y-0.5 active:shadow-[0_1px_0_#282D2C]"
    >
      {user ? (
        <Play
          className="h-4 w-4 fill-current transition-transform group-hover:scale-110"
          aria-hidden="true"
        />
      ) : (
        <LogIn
          className="h-4 w-4 transition-transform group-hover:scale-110"
          aria-hidden="true"
        />
      )}
      <span>
        {!isLoading && user ? 'Continue Your Case' : 'Sign In to Start'}
      </span>
      <ArrowRight
        className="h-5 w-5 transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      />
    </button>
  );
}
