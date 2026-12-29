import { CaseHqClient } from '@/components/cases/CaseHqClient';
import { CaseAccessGuard } from '@/components/onboarding/CaseAccessGuard';

export default function CasesPage() {
  return (
    <CaseAccessGuard>
      <CaseHqClient />
    </CaseAccessGuard>
  );
}
