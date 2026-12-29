import type { Metadata } from 'next';
import { GuideHubClient } from '@/components/guide/GuideHubClient';

export const metadata: Metadata = {
  title: 'Full Detective Guide & Info',
  description:
    'Complete rules, scoring formulas, tier progression, investigation modes, achievements, and learning resources for Redtail Records.',
};

export default function GuidePage() {
  return <GuideHubClient />;
}
