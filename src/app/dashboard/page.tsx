import type { Metadata } from 'next';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const metadata: Metadata = {
  title: 'Detective Dashboard',
  description:
    'Sign in to your Redtail Records detective account to track XP, solved cases, fraud track mastery, vocab learned, and certification progress.',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
