import type { Metadata, Viewport } from 'next';
import { Sora, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { TOKENS, tokensToCssString } from '@/styles/tokens';
import { getSiteContent } from '@/lib/content';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { SiteFooter } from '@/components/ui/SiteFooter';
import { SmoothScrollProvider } from '@/components/ui/SmoothScrollProvider';
import { AppMotionProvider, PageTransition } from '@/components/ui/MotionPrimitives';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';
import { GoogleAnalytics } from '@/components/ui/GoogleAnalytics';
import { getSiteBaseUrl } from '@/lib/seo';

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: TOKENS.colors.navy,
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  title: 'ThynxAI — Building Intelligence. Engineering the Future.',
  description:
    'Thynx AI Private Limited builds QurA-I healthcare infrastructure and clinical SaaS alongside Thynx Labs IoT, AIoT, PCB, and embedded product engineering.',
  openGraph: {
    siteName: 'ThynxAI',
    type: 'website',
    images: [{ url: '/images/generated/pod-hero-twilight.jpg', width: 1200, height: 675 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSiteContent();

  return (
    <html
      lang="en"
      className={`${sora.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <style id="thynx-design-tokens" dangerouslySetInnerHTML={{ __html: tokensToCssString() }} />
      </head>
      <body className="flex min-h-screen flex-col bg-offwhite text-charcoal">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-electric focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <AppMotionProvider>
          <SmoothScrollProvider />
          <SiteHeader site={site} />
          <main id="main-content" className="flex-1 bg-offwhite">
            <PageTransition>{children}</PageTransition>
          </main>
          <SiteFooter site={site} />
          <GoogleAnalytics />
          <CookieConsentBanner />
        </AppMotionProvider>
      </body>
    </html>
  );
}
