import type { Metadata } from 'next';
import { ChallengesHubClient } from '@/components/challenges/ChallengesHubClient';

export const metadata: Metadata = {
  title: 'Challenges, Drops & Accessories Locker',
  description:
    'Play bi-weekly case drops, Hardcore difficulty challenges, equip detective accessories, and compare scores with friends.',
};

export default function ChallengesPage() {
  return <ChallengesHubClient />;
}
