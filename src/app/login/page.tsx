import type { Metadata } from 'next';
import { LoginRedirectClient } from '@/components/dashboard/LoginRedirectClient';

export const metadata: Metadata = {
  title: 'Detective Login',
  description:
    'Sign in or create your Redtail Records detective account with username, email, and password.',
};

export default function LoginPage() {
  return <LoginRedirectClient />;
}
