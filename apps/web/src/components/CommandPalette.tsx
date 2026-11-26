'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Star } from 'lucide-react';
import { getLiveTools, CATEGORIES } from '@600tools/tool-registry';

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const router = useRouter();

  const liveTools = React.useMemo(() => getLiveTools(), []);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveTools.slice(0, 12);
    return liveTools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortDescription.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.keywords ?? []).some((k) => k.toLowerCase().includes(q))
      )
      .slice(0, 15);
  }, [query, liveTools]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('600tools:open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('600tools:open-search', onCustomOpen);
    };
  }, []);

  React.useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  if (!open) return null;

  const go = (slug: string) => {
    setOpen(false);
    router.push(`/tool/${slug}`);
  };

  const onInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex]!.slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[10vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search 900 Tools"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-gold/30 bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b hairline-border px-4 py-3">
          <Search className="h-5 w-5 text-gold shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Search verified tools (e.g. JSON, GST, QR, PDF merge, EMI, hash)..."
            className="w-full bg-transparent text-sm text-ivory placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="rounded-md p-1 text-muted hover:text-ivory"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted">
              No live tools matched &ldquo;{query}&rdquo;. Try another keyword or browse{' '}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.push('/tools');
                }}
                className="text-gold underline"
              >
                the full directory
              </button>
              .
            </div>
          ) : (
            <ul role="listbox" aria-label="Tool results" className="space-y-1">
              {results.map((tool, idx) => {
                const cat = CATEGORIES.find((c) => c.slug === tool.category);
                const active = idx === activeIndex;
                return (
                  <li key={tool.id}>
                    <button
                      type="button"
                      onClick={() => go(tool.slug)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        active ? 'bg-elevated text-ivory' : 'text-ivory hover:bg-elevated/60'
                      }`}
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{tool.name}</span>
                          {tool.popular && <Star className="h-3 w-3 text-gold shrink-0" aria-hidden="true" />}
                        </div>
                        <p className="truncate text-xs text-muted">{tool.shortDescription}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-md border hairline-border px-2 py-0.5 text-[11px] text-muted">
                          {cat?.name ?? tool.category}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t hairline-border px-4 py-2 text-[11px] text-muted">
          <span>Use ↑ ↓ to navigate, Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
