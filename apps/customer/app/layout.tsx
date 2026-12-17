import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '../styles/globals.css';
import { ThemeProvider } from '../providers/theme-provider';
import { QueryProvider } from '../providers/query-provider';
import { AppShell } from '../components/layout/app-shell';
import { WebsiteVisitTracker } from '../components/analytics/website-visit-tracker';
import { ServiceWorkerRegister, OfflineDetector } from '../components/offline';

const inter = localFont({
  src: '../public/fonts/inter-latin.woff2',
  variable: '--font-sans',
  weight: '100 900',
  display: 'swap',
});

const playfair = localFont({
  src: '../public/fonts/playfair-display-latin.woff2',
  variable: '--font-serif',
  weight: '400 900',
  display: 'swap',
});

const fraunces = localFont({
  src: [
    { path: '../public/fonts/fraunces-latin.woff2', weight: '400 800', style: 'normal' },
    { path: '../public/fonts/fraunces-italic-latin.woff2', weight: '400 800', style: 'italic' },
  ],
  variable: '--font-fraunces',
  display: 'swap',
});

const cormorant = localFont({
  src: [
    {
      path: '../public/fonts/cormorant-garamond-latin.woff2',
      weight: '300 700',
      style: 'normal',
    },
    {
      path: '../public/fonts/cormorant-garamond-italic-latin.woff2',
      weight: '300 700',
      style: 'italic',
    },
  ],
  variable: '--font-cormorant',
  display: 'swap',
});

const alexBrush = localFont({
  src: '../public/fonts/alex-brush-latin.woff2',
  variable: '--font-script',
  weight: '400',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'Quality Bakers Menu',
    template: '%s | Quality Bakers',
  },
  description: 'A premium digital menu experience.',
  icons: {
    icon: [{ url: '/favicon.ico' }, { url: '/icon.png', sizes: '32x32', type: 'image/png' }],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Quality Bakers Menu',
    description: 'Explore our artisanal baked goods.',
    url: 'https://menu.qualitybakers.com',
    siteName: 'Quality Bakers',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quality Bakers Menu',
    description: 'Explore our artisanal baked goods.',
  },
  alternates: {
    canonical: 'https://menu.qualitybakers.com',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} ${fraunces.variable} ${cormorant.variable} ${alexBrush.variable} min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/20 selection:text-primary`}
      >
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <WebsiteVisitTracker />
            <ServiceWorkerRegister />
            <OfflineDetector />
            <AppShell>{children}</AppShell>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
