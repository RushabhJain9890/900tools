import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCategoryBySlug, getToolsByCategory } from '@600tools/tool-registry';
import { ToolCardStar } from '@/components/ToolCardStar';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: 'Category Not Found' };
  return {
    title: `${cat.name} — Free Online Utilities`,
    description: cat.description,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const tools = getToolsByCategory(cat.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-ivory">{cat.name}</span>
      </nav>

      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-extrabold text-ivory">{cat.name}</h1>
        <p className="text-sm text-muted max-w-2xl">{cat.description}</p>
      </div>

      {tools.length === 0 ? (
        <div className="rounded-2xl border hairline-border bg-surface p-8 text-center space-y-3">
          <p className="text-sm text-ivory font-medium">
            Tools in this category are currently in our implementation queue.
          </p>
          <p className="text-xs text-muted">
            We only publish tools here once they pass automated functional and output verification.
          </p>
          <Link href="/tools" className="inline-block rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-gold-ink">
            Browse Live Tools
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tool/${tool.slug}`}
              className="flex flex-col justify-between rounded-xl border hairline-border bg-surface p-3.5 transition-colors hover:border-gold/50 hover:bg-elevated/60"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-sm font-bold text-ivory truncate">{tool.name}</h2>
                  <ToolCardStar slug={tool.slug} />
                </div>
                <p className="text-xs text-muted line-clamp-2">{tool.shortDescription}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
