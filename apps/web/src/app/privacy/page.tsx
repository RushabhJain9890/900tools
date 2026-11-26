import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — 900 Tools by AnantGrow',
  description: 'How 900 Tools handles local browser processing, zero data storage, and local-only cookies.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="font-heading text-3xl font-extrabold text-ivory">Privacy Policy</h1>
      <p className="text-sm text-muted leading-relaxed">
        <strong className="text-ivory">900 Tools</strong> (hosted at <code className="font-mono text-gold">tools.anantgrow.com</code> by{' '}
        <a href="https://www.anantgrow.com/" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">AnantGrow</a>)
        is engineered around a strict <strong className="text-ivory">Zero-Data-Storage</strong> principle.
      </p>

      <div className="space-y-3 rounded-2xl border hairline-border bg-surface p-6 text-sm text-muted leading-relaxed">
        <h2 className="font-heading text-base font-bold text-ivory">1. Local Browser Processing</h2>
        <p>
          All text, JSON, image, PDF, OCR, audio, and video utilities run directly in your browser using JavaScript, Web Crypto, HTML5 Canvas, and WebAssembly. Your files and inputs never leave your device and are never logged or stored on our servers.
        </p>

        <h2 className="font-heading text-base font-bold text-ivory pt-2">2. Cookies &amp; Local Storage</h2>
        <p>
          Cookies are used only to save your favorite choices—no other data is saved in cookies, and all cookies are stored locally on your browser, never on our servers. Preferences (Favorites, Recent Tools, Sidebar state, and Theme) remain in your browser for up to 90 days and can be cleared anytime from your browser settings.
        </p>

        <h2 className="font-heading text-base font-bold text-ivory pt-2">3. Zero Ads &amp; Zero Tracking</h2>
        <p>
          900 Tools is completely ad-free. We do not sell user data, inject third-party ad trackers, or require account registration.
        </p>
      </div>

      <p className="text-xs text-muted">
        Questions about privacy? Email{' '}
        <a href="mailto:tools@anantgrow.com" className="text-gold hover:underline">tools@anantgrow.com</a> or visit{' '}
        <Link href="/contact" className="text-gold hover:underline">Contact Us</Link>.
      </p>
    </div>
  );
}
