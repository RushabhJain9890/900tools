import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLiveTools, getToolBySlug, getCategoryBySlug } from '@600tools/tool-registry';
import { ToolWorkbench } from '@/components/ToolWorkbench';
import { FavoriteToggleButton } from '@/components/FavoriteToggleButton';
import { getToolGuide } from '@/lib/toolGuides';

export function generateStaticParams() {
  return getLiveTools().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.status !== 'live') return { title: 'Tool Not Found' };
  return {
    title: tool.name,
    description: tool.shortDescription,
    keywords: tool.keywords,
    alternates: { canonical: `/tool/${tool.slug}` },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.status !== 'live') notFound();

  const category = getCategoryBySlug(tool.category);
  const related = (tool.relatedSlugs ?? [])
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t && t.status === 'live'));

  const showAnantGrowCta = ['business', 'marketing', 'web', 'image'].includes(tool.category);
  const guide = getToolGuide(tool);
  const canonicalOrigin = process.env.NEXT_PUBLIC_CANONICAL_ORIGIN ?? 'https://tools.anantgrow.com';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalOrigin },
          { '@type': 'ListItem', position: 2, name: category?.name ?? tool.category, item: `${canonicalOrigin}/category/${tool.category}` },
          { '@type': 'ListItem', position: 3, name: tool.name, item: `${canonicalOrigin}/tool/${tool.slug}` },
        ],
      },
      {
        '@type': 'WebApplication',
        name: tool.name,
        description: tool.shortDescription,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        url: `${canonicalOrigin}/tool/${tool.slug}`,
        publisher: {
          '@type': 'Organization',
          name: 'AnantGrow',
          url: 'https://www.anantgrow.com/',
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/category/${tool.category}`} className="hover:text-gold">
          {category?.name ?? tool.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ivory">{tool.name}</span>
      </nav>

      {/* Header + Interactive Workbench Above the Fold */}
      <section className="rounded-3xl border hairline-border bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-extrabold text-ivory sm:text-3xl">
              {tool.name}
            </h1>
            <p className="text-sm text-muted max-w-2xl">{tool.shortDescription}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <FavoriteToggleButton slug={tool.slug} />
          </div>
        </div>

        <ToolWorkbench tool={tool} />

        {/* Use Case & How-To Steps */}
        <div className="rounded-2xl border border-gold/25 bg-canvas/70 p-4 sm:p-5 space-y-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gold">Use Case</span>
            <p className="text-sm text-ivory leading-relaxed">{guide.useCase}</p>
          </div>
          <div className="border-t hairline-border pt-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gold block mb-2">How to Use (3 Steps)</span>
            <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {guide.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl border hairline-border bg-surface/60 p-2.5 text-xs text-muted">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 font-mono text-[11px] font-bold text-gold">
                    {i + 1}
                  </span>
                  <span className="leading-snug text-ivory/90">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-heading text-lg font-bold text-ivory">Related Tools</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/tool/${r.slug}`}
                className="rounded-xl border hairline-border bg-surface p-4 hover:border-gold/50 transition-colors"
              >
                <h3 className="font-heading text-sm font-bold text-ivory">{r.name}</h3>
                <p className="mt-1 text-xs text-muted line-clamp-2">{r.shortDescription}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
