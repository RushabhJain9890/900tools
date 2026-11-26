'use client';

import * as React from 'react';
import { Star } from 'lucide-react';
import {
  loadUserPreferences,
  toggleFavoriteSlug,
  recordRecentTool,
} from '@/lib/userPreferences';

export function FavoriteToggleButton({ slug }: { slug: string }) {
  const [isFav, setIsFav] = React.useState(false);

  React.useEffect(() => {
    const prefs = recordRecentTool(slug);
    setIsFav(prefs.favorites.includes(slug));

    const onUpdate = () => {
      const latest = loadUserPreferences();
      setIsFav(latest.favorites.includes(slug));
    };
    window.addEventListener('600tools:prefs-updated', onUpdate);
    return () => window.removeEventListener('600tools:prefs-updated', onUpdate);
  }, [slug]);

  const handleToggle = () => {
    const updated = toggleFavoriteSlug(slug);
    setIsFav(updated.favorites.includes(slug));
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isFav ? 'Remove from Favorites (saved 90 days)' : 'Save to Favorites (saved 90 days)'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
        isFav
          ? 'border-gold bg-gold/15 text-gold'
          : 'hairline-border bg-elevated text-muted hover:border-gold/50 hover:text-ivory'
      }`}
    >
      <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-gold text-gold' : ''}`} aria-hidden="true" />
      <span>{isFav ? 'Favorited' : 'Favorite'}</span>
    </button>
  );
}
