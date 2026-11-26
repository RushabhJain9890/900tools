import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { Manrope, Inter, Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import { getLiveTools } from '@600tools/tool-registry';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AppSidebar } from '@/components/AppSidebar';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import './globals.css';

const CommandPalette = dynamic(() =>
  import('@/components/CommandPalette').then((m) => m.CommandPalette)
);

const manrope = Manrope({ subsets: ['latin'], variable: '--font-heading', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-editorial',
  display: 'swap',
  preload: false,
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

const canonicalOrigin = process.env.NEXT_PUBLIC_CANONICAL_ORIGIN ?? 'https://tools.anantgrow.com';

export const metadata: Metadata = {
  metadataBase: new URL(canonicalOrigin),
  title: {
    default: '900 Tools — Tools by AnantGrow',
    template: '%s | 900 Tools by AnantGrow',
  },
  description:
    '900 Tools by AnantGrow (anantgrow.com) — Fast, privacy-first online utilities hosted on tools.anantgrow.com.',
  icons: {
    icon: '/favicon.png',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: '900 Tools by AnantGrow',
    title: '900 Tools — Tools by AnantGrow',
    description:
      'Fast, privacy-first online utilities for developers, creators, businesses, and students. Powered by AnantGrow.',
    url: canonicalOrigin,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const liveCount = getLiveTools().length;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${cormorant.variable} ${jetbrains.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('600tools_theme');if(t==='light'){document.documentElement.classList.add('light');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-canvas text-ivory antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-gold-ink"
        >
          Skip to main content
        </a>
        <SiteHeader liveCount={liveCount} />
        <CommandPalette />
        <div className="flex flex-1">
          <AppSidebar />
          <main id="main-content" className="flex-1 min-w-0">
            {children}
          </main>
        </div>
        <SiteFooter liveCount={liveCount} />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
