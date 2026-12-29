import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { CaseRoomClient } from '@/components/cases/CaseRoomClient';
import { CaseAccessGuard } from '@/components/onboarding/CaseAccessGuard';
import { ALL_CASES, getCaseBySlug } from '@/data/cases';

export function generateStaticParams() {
  return ALL_CASES.map((c) => ({ slug: c.slug }));
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const caseDef = getCaseBySlug(slug);

  if (!caseDef) {
    return (
      <CaseAccessGuard>
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center shadow-[5px_5px_0_#282D2C]">
            <ShieldAlert className="mx-auto h-10 w-10 text-brand-rust" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl font-extrabold text-ink-charcoal">
              Case Dossier Not Found
            </h1>
            <p className="mt-2 text-sm text-ink-charcoal/80">
              We could not locate case &ldquo;{slug}&rdquo;. Please return to Case HQ to pick one of the 15 active cases.
            </p>
            <Link
              href="/cases"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-sm font-bold text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Cases</span>
            </Link>
          </div>
        </div>
      </CaseAccessGuard>
    );
  }

  return (
    <CaseAccessGuard>
      <CaseRoomClient caseDef={caseDef} />
    </CaseAccessGuard>
  );
}
