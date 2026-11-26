'use client';

import * as React from 'react';
import { Star } from 'lucide-react';
import { loadUserPreferences, toggleFavoriteSlug } from '@/lib/userPreferences';

export function ToolCardStar({ slug }: { slug: string }) {
  const [isFav, setIsFav] = React.useState(false);

  React.useEffect(() => {
    setIsFav(loadUserPreferences().favorites.includes(slug));
    const onUpdate = () => setIsFav(loadUserPreferences().favorites.includes(slug));
    window.addEventListener('600tools:prefs-updated', onUpdate);
    return () => window.removeEventListener('600tools:prefs-updated', onUpdate);
  }, [slug]);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleFavoriteSlug(slug);
    setIsFav(updated.favorites.includes(slug));
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
      title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
      className={`rounded-md p-1 transition-colors ${
        isFav ? 'text-gold' : 'text-muted hover:text-gold'
      }`}
    >
      <Star className={`h-4 w-4 ${isFav ? 'fill-gold' : ''}`} />
    </button>
  );
}
