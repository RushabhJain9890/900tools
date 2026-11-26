import Link from 'next/link';
import { BrandLogo } from '@600tools/ui';

export function SiteFooter({ liveCount: _liveCount }: { liveCount: number }) {
  return (
    <footer className="border-t hairline-border bg-surface/60 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo />
            <p className="font-editorial text-base italic text-gold">
              Infinite Tools. Infinite Possibilities.
            </p>
            <p className="text-xs leading-relaxed text-muted">
              Fast, privacy-first utilities running locally in your browser wherever possible.
            </p>
            <p className="text-xs text-muted">
              A product by{' '}
              <a
                href="https://www.anantgrow.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gold hover:underline"
              >
                AnantGrow
              </a>
            </p>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-ivory">
              Popular Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/category/developer" className="hover:text-gold">Developer Tools</Link></li>
              <li><Link href="/category/image" className="hover:text-gold">Image Tools</Link></li>
              <li><Link href="/category/pdf" className="hover:text-gold">PDF Tools</Link></li>
              <li><Link href="/category/calculator" className="hover:text-gold">Calculators &amp; Finance</Link></li>
              <li><Link href="/category/text" className="hover:text-gold">Text Tools</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-ivory">
              Collections
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/collections/india-essentials" className="hover:text-gold">India Essentials</Link></li>
              <li><Link href="/collections/developer" className="hover:text-gold">Developer Pack</Link></li>
              <li><Link href="/collections/creator" className="hover:text-gold">Creator &amp; Design</Link></li>
              <li><Link href="/collections/business" className="hover:text-gold">Business &amp; Growth</Link></li>
              <li><Link href="/collections/seo" className="hover:text-gold">SEO &amp; Web Audit</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-ivory">
              Trust &amp; Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/about" className="hover:text-gold">About 900 Tools</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-gold">Terms of Use</Link></li>
              <li><Link href="/accessibility" className="hover:text-gold">Accessibility</Link></li>
              <li><Link href="/faq" className="hover:text-gold">FAQ &amp; Status</Link></li>
              <li><Link href="/contact" className="hover:text-gold">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t hairline-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} 900 Tools. Powered by AnantGrow.</p>
          <p>On-device processing by default. Zero hidden data retention.</p>
        </div>
      </div>
    </footer>
  );
}
