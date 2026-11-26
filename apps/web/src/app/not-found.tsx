import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <p className="font-mono text-sm text-gold">404</p>
      <h1 className="font-heading text-3xl font-extrabold text-ivory">Page Not Found</h1>
      <p className="text-sm text-muted">
        The tool or page you requested could not be found. Browse our verified live tools instead.
      </p>
      <div className="flex justify-center gap-3">
        <Link href="/" className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-gold-ink">
          Go Home
        </Link>
        <Link href="/tools" className="rounded-lg border hairline-border bg-surface px-5 py-2.5 text-sm font-semibold text-ivory">
          All Tools
        </Link>
      </div>
    </div>
  );
}
