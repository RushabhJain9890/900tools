import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import { CATEGORIES, COLLECTIONS, getToolBySlug, getLiveTools } from '@600tools/tool-registry';
import { HomeSearchBar } from '@/components/HomeSearchBar';
import { ToolCardStar } from '@/components/ToolCardStar';

// 20 genuinely most-searched tools on the internet
const COMMONLY_USED_SLUGS = [
  'json-formatter',
  'merge-pdf',
  'split-pdf',
  'pdf-to-word',
  'word-to-pdf',
  'pdf-compressor',
  'compressor',
  'remove-background',
  'resizer',
  'jpg-to-pdf',
  'qr-code-generator',
  'password-generator',
  'word-counter',
  'base64',
  'color-picker',
  'age-calculator',
  'percentage-calculator',
  'emi-calculator',
  'unit-converter',
  'diff-checker',
];

export default function HomePage() {
  const totalTools = getLiveTools().length;
  const commonlyUsedTools = COMMONLY_USED_SLUGS
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Compact Hero + Instant Search */}
      <section className="rounded-2xl border hairline-border bg-surface/80 px-5 py-6 sm:px-8 sm:py-7">
        <div className="max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-ivory sm:text-3xl">
              Infinite Tools.{' '}
              <span className="font-editorial font-semibold italic text-gold">
                Fast, Local &amp; Private.
              </span>
            </h1>
            <span className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 font-mono text-xs font-bold text-gold">
              {totalTools} Active Tools
            </span>
          </div>

          <HomeSearchBar />
        </div>
      </section>

      {/* Commonly Used Tools (20 Most Searched Tools on the Internet) */}
      <section aria-labelledby="commonly-used-heading" className="space-y-3.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-gold" aria-hidden="true" />
            <h2 id="commonly-used-heading" className="font-heading text-lg font-bold text-ivory">
              Commonly Used Tools
            </h2>
            <span className="hidden sm:inline text-xs text-muted">
              — Top 20 most searched utilities
            </span>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline"
          >
            Browse All Tools
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {commonlyUsedTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tool/${tool.slug}`}
              className="group flex flex-col justify-between rounded-xl border hairline-border bg-surface px-3.5 py-3 transition-all hover:border-gold/60 hover:bg-elevated/70"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-block rounded bg-canvas px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                    {tool.category}
                  </span>
                  <ToolCardStar slug={tool.slug} />
                </div>
                <h3 className="font-heading text-xs sm:text-sm font-bold text-ivory group-hover:text-gold transition-colors truncate">
                  {tool.name}
                </h3>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted group-hover:text-ivory">
                <span className="truncate">{tool.slug}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-gold" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact Categories */}
      <section aria-labelledby="categories-heading" className="space-y-3.5">
        <h2 id="categories-heading" className="font-heading text-lg font-bold text-ivory">
          Categories
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex items-center justify-between gap-2 rounded-xl border hairline-border bg-surface px-3.5 py-2.5 transition-colors hover:border-gold/60 hover:bg-elevated/60"
            >
              <span className="font-heading text-xs sm:text-sm font-semibold text-ivory group-hover:text-gold truncate">
                {cat.name}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-gold" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Compact Curated Toolkits */}
      <section aria-labelledby="collections-heading" className="space-y-3.5">
        <h2 id="collections-heading" className="font-heading text-lg font-bold text-ivory">
          Curated Toolkits
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              href={`/collections/${col.slug}`}
              className="rounded-xl border hairline-border bg-surface/70 p-4 transition-colors hover:border-gold/50"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-bold text-ivory">{col.name}</h3>
                <span className="rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">
                  {col.badge}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted line-clamp-2">{col.description}</p>
            </Link>
          ))}
        </div>
      </section>
      {/* About & Mission */}
      <section className="rounded-2xl border border-gold/25 bg-surface/80 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="font-heading text-base font-bold text-ivory">
            900 Tools by <span className="text-gold">AnantGrow</span> — Secured, Ad-Free &amp; Zero Data Storage
          </h2>
          <p className="text-xs leading-relaxed text-muted">
            Built to make everyday tasks effortless without saving your data. Our mission combines modern browser tech with social care—supporting community food drives as we grow. Suggest new tools at{' '}
            <a href="mailto:tools@anantgrow.com" className="text-gold font-semibold hover:underline">
              tools@anantgrow.com
            </a>.
          </p>
        </div>
        <Link
          href="/about"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-gold/40 px-4 text-xs font-semibold text-gold hover:bg-gold hover:text-gold-ink transition-colors"
        >
          Our Mission <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
