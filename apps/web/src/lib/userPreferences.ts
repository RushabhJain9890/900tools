'use client';

export interface UserPreferences {
  favorites: string[];
  recentTools: string[];
  expandedCategories: string[];
  sidebarCollapsed: boolean;
}

const STORAGE_KEY = '600tools_prefs_v1';
const COOKIE_NAME = '600tools_prefs';
const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60; // 3 months (7,776,000s)

const DEFAULT_PREFS: UserPreferences = {
  favorites: ['json-formatter', 'merge-pdf', 'color-picker', 'qr-code-generator'],
  recentTools: [],
  expandedCategories: ['developer', 'pdf', 'image'],
  sidebarCollapsed: false,
};

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]!) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAgeSeconds}; path=/; SameSite=Lax`;
}

export function loadUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const lsRaw = window.localStorage.getItem(STORAGE_KEY);
    if (lsRaw) {
      return { ...DEFAULT_PREFS, ...JSON.parse(lsRaw) };
    }
    const cookieRaw = readCookie(COOKIE_NAME);
    if (cookieRaw) {
      const parsed = { ...DEFAULT_PREFS, ...JSON.parse(cookieRaw) };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return DEFAULT_PREFS;
}

export function saveUserPreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(prefs);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    writeCookie(COOKIE_NAME, serialized, NINETY_DAYS_SECONDS);
    window.dispatchEvent(new CustomEvent('600tools:prefs-updated', { detail: prefs }));
  } catch {
    // ignore storage quota errors
  }
}

export function toggleFavoriteSlug(slug: string): UserPreferences {
  const current = loadUserPreferences();
  const exists = current.favorites.includes(slug);
  const favorites = exists
    ? current.favorites.filter((s) => s !== slug)
    : [slug, ...current.favorites];
  const next = { ...current, favorites };
  saveUserPreferences(next);
  return next;
}

export function recordRecentTool(slug: string): UserPreferences {
  const current = loadUserPreferences();
  const recentTools = [slug, ...current.recentTools.filter((s) => s !== slug)].slice(0, 8);
  const next = { ...current, recentTools };
  saveUserPreferences(next);
  return next;
}
