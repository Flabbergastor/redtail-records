'use client';

export interface ScorePopupItem {
  id: string;
  text: string;
  tone: 'xp' | 'combo' | 'penalty';
}

export function FloatingScorePopups({ items }: { items: ScorePopupItem[] }) {
  if (items.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-6 top-24 z-50 flex flex-col items-end gap-2 sm:right-10"
    >
      {items.map((item) => {
        const badgeStyle =
          item.tone === 'combo'
            ? 'border-ink-charcoal bg-brand-primary text-white shadow-[0_3px_0_#282D2C]'
            : item.tone === 'penalty'
              ? 'border-brand-rust bg-ink-charcoal text-brand-coral shadow-[0_3px_0_#282D2C]'
              : 'border-ink-charcoal bg-semantic-verified text-white shadow-[0_3px_0_#282D2C]';

        return (
          <div
            key={item.id}
            className={`animate-float-up rounded-xl border-2 px-3.5 py-1.5 font-mono text-xs font-extrabold tracking-wide uppercase sm:text-sm ${badgeStyle}`}
          >
            {item.text}
          </div>
        );
      })}
    </div>
  );
}
