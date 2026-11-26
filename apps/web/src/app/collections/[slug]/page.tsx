import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COLLECTIONS, getCollectionBySlug, getToolsByCollection } from '@600tools/tool-registry';
import { PrivacyBadge } from '@600tools/ui';

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = getCollectionBySlug(slug);
  if (!col) return { title: 'Collection Not Found' };
  return {
    title: `${col.name} Toolkit`,
    description: col.description,
    alternates: { canonical: `/collections/${col.slug}` },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const col = getCollectionBySlug(slug);
  if (!col) notFound();

  const tools = getToolsByCollection(col.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-ivory">{col.name}</span>
      </nav>

      <div className="space-y-2">
        <span className="inline-block rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-xs font-semibold text-gold">
          {col.badge}
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-ivory">{col.name}</h1>
        <p className="text-sm text-muted max-w-2xl">{col.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.id}
            href={`/tool/${tool.slug}`}
            className="flex flex-col justify-between rounded-2xl border hairline-border bg-surface p-5 transition-colors hover:border-gold/50"
          >
            <div className="space-y-2">
              <PrivacyBadge mode={tool.executionMode} />
              <h2 className="font-heading text-base font-bold text-ivory pt-1">{tool.name}</h2>
              <p className="text-sm text-muted">{tool.shortDescription}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
