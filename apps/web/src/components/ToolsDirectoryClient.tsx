'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { ToolDefinition, CategoryMeta } from '@600tools/tool-registry';
import { ToolCardStar } from './ToolCardStar';

export function ToolsDirectoryClient({
  tools,
  categories,
  initialQuery = '',
}: {
  tools: ToolDefinition[];
  categories: CategoryMeta[];
  initialQuery?: string;
}) {
  const [query, setQuery] = React.useState(initialQuery);
  const [selectedCat, setSelectedCat] = React.useState<string>('all');

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (selectedCat !== 'all' && t.category !== selectedCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.keywords ?? []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [tools, query, selectedCat]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter verified tools by name, keyword, or category..."
            aria-label="Filter tools"
            className="h-11 w-full rounded-xl border hairline-border bg-surface pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-gold"
          />
        </div>
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          aria-label="Filter by category"
          className="h-11 rounded-xl border hairline-border bg-surface px-3.5 text-sm text-ivory"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => {
            const count = tools.filter((t) => t.category === c.slug).length;
            if (count === 0) return null;
            return (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            );
          })}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((tool) => (
          <Link
            key={tool.id}
            href={`/tool/${tool.slug}`}
            className="flex flex-col justify-between rounded-xl border hairline-border bg-surface p-3.5 transition-colors hover:border-gold/50 hover:bg-elevated/60"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium uppercase text-gold">
                  {tool.category}
                </span>
                <ToolCardStar slug={tool.slug} />
              </div>
              <h2 className="font-heading text-sm font-bold text-ivory">{tool.name}</h2>
              <p className="text-xs text-muted line-clamp-2">{tool.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
