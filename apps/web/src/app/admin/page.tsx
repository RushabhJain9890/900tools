import type { Metadata } from 'next';
import { CATEGORIES, getLiveTools, getToolsByCategory } from '@600tools/tool-registry';

export const metadata: Metadata = {
  title: 'Admin Console',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const liveTools = getLiveTools();
  const authConfigured = Boolean(process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_SESSION_SECRET);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b hairline-border pb-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ivory">900 Tools Admin Console</h1>
          <p className="text-xs text-muted">
            Protected operations surface — never bundled into public landing routes.
          </p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            authConfigured
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
          }`}
        >
          {authConfigured ? 'RBAC + Session Auth Active' : 'Set ADMIN_PASSWORD_HASH & ADMIN_SESSION_SECRET to enable login'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border hairline-border bg-surface p-5">
          <p className="text-xs text-muted">Verified Live Tools</p>
          <p className="mt-1 font-heading text-3xl font-extrabold text-gold">{liveTools.length}</p>
        </div>
        <div className="rounded-2xl border hairline-border bg-surface p-5">
          <p className="text-xs text-muted">Active Categories</p>
          <p className="mt-1 font-heading text-3xl font-extrabold text-ivory">{CATEGORIES.length}</p>
        </div>
        <div className="rounded-2xl border hairline-border bg-surface p-5">
          <p className="text-xs text-muted">On-Device Ratio</p>
          <p className="mt-1 font-heading text-3xl font-extrabold text-emerald-400">
            {Math.round((liveTools.filter((t) => t.executionMode === 'on-device').length / Math.max(1, liveTools.length)) * 100)}%
          </p>
        </div>
      </div>

      <div className="rounded-2xl border hairline-border bg-surface p-6 space-y-4">
        <h2 className="font-heading text-base font-bold text-ivory">Category Coverage</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="rounded-xl border hairline-border bg-canvas/60 p-3">
              <p className="text-xs font-medium text-ivory">{c.name}</p>
              <p className="font-mono text-sm text-gold">{getToolsByCategory(c.slug).length} live</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
