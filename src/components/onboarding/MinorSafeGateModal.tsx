'use client';

import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { MinorSafeGate } from './MinorSafeGate';

export function MinorSafeGateModal() {
  const router = useRouter();
  const { isGateModalOpen, pendingRedirect, closeGateModal } = usePlayer();

  useEffect(() => {
    if (!isGateModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeGateModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGateModalOpen, closeGateModal]);

  if (!isGateModalOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-charcoal/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Minor-Safe Detective Access Gate"
    >
      <div className="relative my-auto w-full max-w-xl">
        <button
          type="button"
          onClick={closeGateModal}
          aria-label="Close clearance dialog"
          className="absolute right-3 top-3 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-ink-charcoal bg-surface-cream text-ink-charcoal hover:bg-brand-coral"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <MinorSafeGate
          onSuccess={() => {
            const target = pendingRedirect;
            closeGateModal();
            if (target) {
              router.push(target);
            }
          }}
        />
      </div>
    </div>
  );
}
