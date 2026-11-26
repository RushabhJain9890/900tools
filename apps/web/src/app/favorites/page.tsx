'use client';

import * as React from 'react';
import Link from 'next/link';
import { Star, Clock, Cookie, Trash2, ArrowRight, LayoutDashboard } from 'lucide-react';
import { getToolBySlug } from '@600tools/tool-registry';
import {
  loadUserPreferences,
  saveUserPreferences,
  toggleFavoriteSlug,
  type UserPreferences,
} from '@/lib/userPreferences';

export default function FavoritesPage() {
  const [prefs, setPrefs] = React.useState<UserPreferences>({
    favorites: [],
    recentTools: [],
    expandedCategories: [],
    sidebarCollapsed: false,
  });

  React.useEffect(() => {
    setPrefs(loadUserPreferences());
    const onUpdate = () => setPrefs(loadUserPreferences());
    window.addEventListener('600tools:prefs-updated', onUpdate);
    return () => window.removeEventListener('600tools:prefs-updated', onUpdate);
  }, []);

  const favTools = React.useMemo(
    () =>
      prefs.favorites
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [prefs.favorites]
  );

  const recentTools = React.useMemo(
    () =>
      prefs.recentTools
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [prefs.recentTools]
  );

  const clearRecent = () => {
    const next = { ...prefs, recentTools: [] };
    setPrefs(next);
    saveUserPreferences(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-5">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-extrabold text-ivory flex items-center gap-2.5 sm:text-3xl">
            <Star className="h-6 w-6 fill-gold text-gold" />
            My Favorites
          </h1>
          <p className="text-xs sm:text-sm text-muted flex items-center gap-1.5">
            <Cookie className="h-3.5 w-3.5 text-gold" />
            Saved automatically in your browser Cookie &amp; Cache for 90 days (3 months).
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-surface px-4 py-2 text-xs font-semibold text-ivory hover:border-gold hover:text-gold"
        >
          <LayoutDashboard className="h-3.5 w-3.5 text-gold" />
          Back to Dashboard
        </Link>
      </div>

      {/* Favorited Tools Grid */}
      <section className="space-y-3.5">
        <h2 className="font-heading text-lg font-bold text-ivory">
          Pinned Tools ({favTools.length})
        </h2>

        {favTools.length === 0 ? (
          <div className="rounded-2xl border hairline-border bg-surface p-8 text-center space-y-3">
            <Star className="h-8 w-8 text-gold mx-auto opacity-70" />
            <p className="text-sm font-medium text-ivory">No favorite tools pinned yet.</p>
            <p className="text-xs text-muted">
              Open any tool and click the <strong>Favorite</strong> button to pin it here for quick access.
            </p>
            <Link
              href="/tools"
              className="inline-block rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-gold-ink"
            >
              Browse Tools
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {favTools.map((tool) => (
              <div
                key={tool.id}
                className="flex flex-col justify-between rounded-xl border hairline-border bg-surface p-4 hover:border-gold/50 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gold">
                      {tool.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPrefs(toggleFavoriteSlug(tool.slug))}
                      title="Remove from Favorites"
                      className="text-gold hover:text-ivory"
                    >
                      <Star className="h-4 w-4 fill-gold" />
                    </button>
                  </div>
                  <Link href={`/tool/${tool.slug}`} className="block group">
                    <h3 className="font-heading text-sm font-bold text-ivory group-hover:text-gold transition-colors">
                      {tool.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted line-clamp-2">{tool.shortDescription}</p>
                  </Link>
                </div>
                <Link
                  href={`/tool/${tool.slug}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline"
                >
                  Open <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Used Tools */}
      {recentTools.length > 0 && (
        <section className="space-y-3.5 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ivory flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold" />
              Recently Used
            </h2>
            <button
              type="button"
              onClick={clearRecent}
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {recentTools.map((tool) => (
              <Link
                key={`rec-${tool.id}`}
                href={`/tool/${tool.slug}`}
                className="rounded-xl border hairline-border bg-surface/70 px-3.5 py-2.5 hover:border-gold/50 transition-colors"
              >
                <div className="text-xs font-bold text-ivory truncate">{tool.name}</div>
                <div className="text-[10px] uppercase text-gold mt-0.5">{tool.category}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
