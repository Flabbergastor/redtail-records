import type { Metadata } from 'next';
import Script from 'next/script';
import {
  Fraunces,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
  Special_Elite,
} from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { AppShell } from '@/components/layout/AppShell';
import { MobileBottomNavBar } from '@/components/layout/MobileBottomNavBar';
import { MinorSafeGateModal } from '@/components/onboarding/MinorSafeGateModal';
import { QuickTutorialModal } from '@/components/onboarding/QuickTutorialModal';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { AuthRouteGuard } from '@/components/providers/AuthRouteGuard';
import { PlayerProvider } from '@/components/providers/PlayerProvider';
import { BRAND_NAME, BRAND_TAGLINE } from '@/config/brand';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const specialElite = Special_Elite({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-special-elite',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME}: Financial Detective Game`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: `${BRAND_TAGLINE} An interactive financial literacy and cybersecurity detective game with Finnick the Fennec Fox.`,
};

const THEME_INIT_SCRIPT = `(function(){try{var k='redtail_theme_v1';var s=localStorage.getItem(k);var t=(s==='dark')?'dark':'light';var r=document.documentElement;r.dataset.theme=t;if(t==='dark'){r.classList.add('dark');}else{r.classList.remove('dark');}r.style.colorScheme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable} ${specialElite.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-surface-cream font-sans text-ink-charcoal antialiased">
        <PlayerProvider>
          <AuthProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-rust focus:px-4 focus:py-2 focus:font-bold focus:text-white"
            >
              Skip to main content
            </a>
            <AppShell>
              <AuthRouteGuard>{children}</AuthRouteGuard>
            </AppShell>
            <MobileBottomNavBar />
            <MinorSafeGateModal />
            <QuickTutorialModal />
          </AuthProvider>
        </PlayerProvider>
        <Analytics />
        <Script
          id="cloudflare-web-analytics"
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "e42d49df502844a2994527cee89b5c09"}'
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
