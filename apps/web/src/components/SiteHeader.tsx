'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, Menu, X, Puzzle } from 'lucide-react';
import { BrandLogo } from '@600tools/ui';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader({ liveCount: _liveCount }: { liveCount: number }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('600tools:open-search'));
  };

  return (
    <header className="sticky top-0 z-40 border-b hairline-border bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="focus-visible:rounded-lg">
            <BrandLogo />
          </Link>
          <nav aria-label="Primary" className="hidden md:flex items-center gap-5 text-sm font-medium text-muted">
            <Link href="/" className="hover:text-ivory transition-colors">
              Dashboard
            </Link>
            <Link href="/favorites" className="hover:text-ivory transition-colors">
              Favorites
            </Link>
            <Link href="/tools" className="hover:text-ivory transition-colors">
              All Tools
            </Link>
            <Link href="/collections/india-essentials" className="hover:text-ivory transition-colors">
              India Essentials
            </Link>
            <Link href="/about" className="hover:text-ivory transition-colors">
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/extension"
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-lg border border-gold/45 bg-gold/10 px-3 text-xs font-semibold text-gold hover:bg-gold hover:text-gold-ink transition-colors"
          >
            <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Get Extension</span>
          </Link>
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex h-10 items-center gap-2.5 rounded-lg border hairline-border bg-surface px-3 text-sm text-muted transition-colors hover:border-gold/50 hover:text-ivory"
          >
            <Search className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="hidden sm:inline">Search tools...</span>
            <kbd className="hidden md:inline-flex items-center rounded border hairline-border px-1.5 py-0.5 font-mono text-[10px] text-muted">
              Ctrl K
            </kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border hairline-border bg-surface text-ivory md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t hairline-border bg-surface px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/tools" onClick={() => setMobileOpen(false)} className="py-1.5 text-ivory hover:text-gold">
              All Tools
            </Link>
            <Link href="/collections/india-essentials" onClick={() => setMobileOpen(false)} className="py-1.5 text-ivory hover:text-gold">
              India Essentials
            </Link>
            <Link href="/collections/developer" onClick={() => setMobileOpen(false)} className="py-1.5 text-ivory hover:text-gold">
              Developer Pack
            </Link>
            <Link href="/extension" onClick={() => setMobileOpen(false)} className="py-1.5 text-gold font-semibold">
              Get Extension
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="py-1.5 text-ivory hover:text-gold">
              About &amp; Privacy
            </Link>
            <Link href="/faq" onClick={() => setMobileOpen(false)} className="py-1.5 text-ivory hover:text-gold">
              FAQ
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
