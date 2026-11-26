'use client';

import * as React from 'react';
import { Cookie } from 'lucide-react';

const CONSENT_KEY = '600tools_cookie_consent_v1';

export function CookieConsentBanner() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore
    }
  }, []);

  const accept = (choice: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      document.cookie = `${CONSENT_KEY}=${choice}; max-age=${90 * 24 * 60 * 60}; path=/; SameSite=Lax`;
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie Consent"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-gold/40 bg-surface p-4 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <Cookie className="h-5 w-5 shrink-0 text-gold mt-0.5" />
        <div className="space-y-2.5">
          <p className="text-xs leading-relaxed text-ivory">
            Cookies are used only to save your favorite choices—no other data is saved in cookies, and all cookies are stored locally on your browser, never on our servers (saved for 90 days).
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => accept('accepted')}
              className="rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-gold-ink hover:bg-gold-hover"
            >
              Accept (Save 90 Days)
            </button>
            <button
              type="button"
              onClick={() => accept('essential')}
              className="rounded-lg border hairline-border bg-elevated px-3 py-1.5 text-xs font-medium text-muted hover:text-ivory"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
