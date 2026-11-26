'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';
import { getLiveTools } from '@600tools/tool-registry';

export function HomeSearchBar() {
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement>(null);

  const allTools = React.useMemo(() => getLiveTools(), []);

  const matches = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return allTools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(term) ||
          t.slug.toLowerCase().includes(term) ||
          t.category.toLowerCase().includes(term) ||
          (t.keywords ?? []).some((k) => k.toLowerCase().includes(term))
      )
      .slice(0, 10);
  }, [q, allTools]);

  React.useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/tools?q=${encodeURIComponent(q.trim())}` : '/tools');
  };

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            placeholder="Search any tool instantly (e.g. JSON, Merge PDF, QR Code, Color Picker, Age)..."
            aria-label="Search tools"
            className="h-11 w-full rounded-xl border hairline-border bg-canvas pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-gold focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-gold px-5 text-sm font-semibold text-gold-ink transition-colors hover:bg-gold-hover"
        >
          Search
        </button>
      </form>

      {open && q.trim().length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border hairline-border bg-surface shadow-2xl">
          {matches.length > 0 ? (
            <div className="divide-y hairline-border">
              {matches.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tool/${tool.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-elevated transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ivory truncate">{tool.name}</div>
                    <div className="text-xs text-muted truncate">{tool.shortDescription}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded bg-canvas px-2 py-0.5 text-[10px] font-semibold uppercase text-gold">
                      {tool.category}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-gold" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="px-4 py-3 text-xs text-muted">
              No tools matched &ldquo;{q}&rdquo;. Press Enter to browse all tools.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
