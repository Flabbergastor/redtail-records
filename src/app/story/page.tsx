import type { Metadata } from 'next';
import { StoryModeClient } from '@/components/story/StoryModeClient';

export const metadata: Metadata = {
  title: 'Story Mode: Operation Redtail Syndicate',
  description:
    'Follow the 3-chapter Redtail Records detective campaign and unlock harder fraud investigations.',
};

export default function StoryModePage() {
  return <StoryModeClient />;
}
