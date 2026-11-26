'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Star, PanelLeftClose, PanelLeftOpen, Cookie, X, LayoutDashboard,
  Music, Briefcase, Calculator, Clock, Code2, FileSpreadsheet,
  FolderOpen, Gamepad2, Image as ImageIcon, Megaphone, Sigma,
  Sparkles, FileText, CheckSquare, Shield, Type, Palette, Video, Globe,
} from 'lucide-react';
import { CATEGORIES, getLiveTools, getToolBySlug } from '@600tools/tool-registry';
import {
  loadUserPreferences,
  saveUserPreferences,
  toggleFavoriteSlug,
  type UserPreferences,
} from '@/lib/userPreferences';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  audio: Music,
  business: Briefcase,
  calculator: Calculator,
  datetime: Clock,
  developer: Code2,
  document: FileSpreadsheet,
  files: FolderOpen,
  games: Gamepad2,
  image: ImageIcon,
  marketing: Megaphone,
  math: Sigma,
  misc: Sparkles,
  pdf: FileText,
  productivity: CheckSquare,
  security: Shield,
  text: Type,
  'ui-animation': Palette,
  video: Video,
  web: Globe,
};

export function AppSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [prefs, setPrefs] = React.useState<UserPreferences>({
    favorites: ['json-formatter', 'merge-pdf', 'color-picker', 'qr-code-generator'],
    recentTools: [],
    expandedCategories: [],
    sidebarCollapsed: false,
  });

  const allTools = React.useMemo(() => getLiveTools(), []);

  const categoryCounts = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of allTools) {
      map[t.category] = (map[t.category] ?? 0) + 1;
    }
    return map;
  }, [allTools]);

  React.useEffect(() => {
    setPrefs(loadUserPreferences());
    const onUpdate = () => setPrefs(loadUserPreferences());
    const onToggleMobile = () => setMobileOpen((v) => !v);
    window.addEventListener('600tools:prefs-updated', onUpdate);
    window.addEventListener('600tools:toggle-sidebar', onToggleMobile);
    return () => {
      window.removeEventListener('600tools:prefs-updated', onUpdate);
      window.removeEventListener('600tools:toggle-sidebar', onToggleMobile);
    };
  }, []);

  const toggleCollapse = () => {
    const next = { ...prefs, sidebarCollapsed: !prefs.sidebarCollapsed };
    setPrefs(next);
    saveUserPreferences(next);
  };

  const onToggleFav = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setPrefs(toggleFavoriteSlug(slug));
  };

  const favoriteTools = React.useMemo(
    () =>
      prefs.favorites
        .map((s) => getToolBySlug(s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [prefs.favorites]
  );

  const expandedBody = (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b hairline-border px-3 py-2.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
          Categories
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleCollapse}
            title="Hide sidebar (show icons)"
            className="hidden lg:inline-flex rounded p-1 text-muted hover:bg-elevated hover:text-ivory"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            title="Close sidebar"
            className="lg:hidden rounded p-1 text-muted hover:bg-elevated hover:text-ivory"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Dashboard & Favorites Quick Links */}
        <div className="space-y-0.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              pathname === '/'
                ? 'bg-gold/15 text-gold'
                : 'text-ivory/90 hover:bg-elevated hover:text-gold'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-gold" />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/favorites"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              pathname === '/favorites'
                ? 'bg-gold/15 text-gold'
                : 'text-ivory/90 hover:bg-elevated hover:text-gold'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Star className="h-4 w-4 shrink-0 fill-gold text-gold" />
              <span>Favorites</span>
            </span>
            <span className="rounded-md bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-gold">
              {favoriteTools.length}
            </span>
          </Link>
        </div>

        {/* Favorites Quick List */}
        {favoriteTools.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 px-1.5 text-[10px] font-bold uppercase tracking-wider text-gold">
              <Star className="h-3 w-3 fill-gold" />
              <span>Pinned</span>
            </div>
            <div className="space-y-0.5">
              {favoriteTools.map((tool) => {
                const active = pathname === `/tool/${tool.slug}`;
                return (
                  <Link
                    key={`fav-${tool.id}`}
                    href={`/tool/${tool.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs transition-colors ${
                      active
                        ? 'bg-gold/15 font-semibold text-gold'
                        : 'text-ivory/90 hover:bg-elevated hover:text-gold'
                    }`}
                  >
                    <span className="truncate">{tool.name}</span>
                    <button
                      type="button"
                      onClick={(e) => onToggleFav(e, tool.slug)}
                      title="Remove from Favorites"
                      className="shrink-0 text-gold hover:text-ivory"
                    >
                      <Star className="h-3 w-3 fill-gold" />
                    </button>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Categories List (Icon + Name + Count, Direct Link) */}
        <div className="space-y-0.5">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.slug] ?? FolderOpen;
            const count = categoryCounts[cat.slug] ?? 0;
            const active = pathname === `/category/${cat.slug}`;
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                  active
                    ? 'bg-gold/15 font-semibold text-gold'
                    : 'text-ivory/90 hover:bg-elevated hover:text-gold'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-gold' : 'text-gold/80'}`} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="rounded-md bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 90-Day Cookie & Cache Persistence Status */}
      <div className="border-t hairline-border bg-canvas/50 px-3 py-2 text-[10px] text-muted flex items-center gap-1.5">
        <Cookie className="h-3 w-3 shrink-0 text-gold" />
        <span className="truncate">Saved 90 days (Cookie &amp; Cache)</span>
      </div>
    </div>
  );

  const collapsedIconRail = (
    <div className="flex h-full flex-col items-center py-2.5 gap-1">
      <button
        type="button"
        onClick={toggleCollapse}
        title="Expand Sidebar"
        className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border hairline-border bg-canvas text-gold hover:border-gold"
      >
        <PanelLeftOpen className="h-4 w-4" />
      </button>

      <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-1 px-1.5">
        <Link
          href="/"
          title="Dashboard"
          aria-label="Dashboard"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            pathname === '/'
              ? 'bg-gold/20 text-gold border border-gold/40'
              : 'text-muted hover:bg-elevated hover:text-gold'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
        </Link>
        <Link
          href="/favorites"
          title={`Favorites (${favoriteTools.length})`}
          aria-label={`Favorites (${favoriteTools.length})`}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            pathname === '/favorites'
              ? 'bg-gold/20 text-gold border border-gold/40'
              : 'text-gold/80 hover:bg-elevated hover:text-gold'
          }`}
        >
          <Star className="h-4 w-4 fill-gold/40" />
        </Link>
        <div className="my-1 w-6 border-t hairline-border" />
        {CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.slug] ?? FolderOpen;
          const count = categoryCounts[cat.slug] ?? 0;
          const active = pathname === `/category/${cat.slug}`;
          return (
            <Link
              key={`rail-${cat.slug}`}
              href={`/category/${cat.slug}`}
              title={`${cat.name} (${count})`}
              aria-label={`${cat.name} (${count})`}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                active
                  ? 'bg-gold/20 text-gold border border-gold/40'
                  : 'text-muted hover:bg-elevated hover:text-gold'
              }`}
            >
              <Icon className="h-4 w-4" />
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar (Expanded or Icon-Only Rail) */}
      <aside
        aria-label="Categories Sidebar"
        className={`hidden lg:block shrink-0 border-r hairline-border bg-surface/50 sticky top-16 h-[calc(100vh-4rem)] transition-all ${
          prefs.sidebarCollapsed ? 'w-14' : 'w-60 xl:w-64'
        }`}
      >
        {prefs.sidebarCollapsed ? collapsedIconRail : expandedBody}
      </aside>

      {/* Mobile Floating Drawer Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-surface px-3.5 py-2 text-xs font-bold text-gold shadow-xl"
      >
        <PanelLeftOpen className="h-4 w-4" />
        Categories
      </button>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full border-r hairline-border bg-surface shadow-2xl">
            {expandedBody}
          </aside>
        </div>
      )}
    </>
  );
}
