import type { Metadata } from 'next';
import Link from 'next/link';
import { getLiveTools } from '@600tools/tool-registry';
import { ShieldCheck, Zap, HeartHandshake, Mail, Sparkles, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About 900 Tools — Tools by AnantGrow',
  description:
    'Learn about 900 Tools by AnantGrow: our commitment to ad-free, zero-data-storage utilities and our mission to empower communities.',
};

export default function AboutPage() {
  const totalTools = getLiveTools().length;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <section className="rounded-3xl border hairline-border bg-surface p-6 sm:p-10 space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          <Sparkles className="h-3.5 w-3.5" />
          Developed by AnantGrow · {totalTools} Active Tools · tools.anantgrow.com
        </div>

        <h1 className="font-heading text-3xl font-extrabold text-ivory sm:text-4xl">
          Technology Built for Speed, Privacy &amp; People.
        </h1>

        <p className="text-sm sm:text-base leading-relaxed text-muted">
          <strong className="text-ivory">900 Tools</strong> is crafted by{' '}
          <a href="https://www.anantgrow.com/" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline font-semibold">
            AnantGrow
          </a>{' '}
          with one simple belief: everyday digital work should never cost you your privacy, your time, or your focus.
          Every utility here is engineered to deliver a <strong className="text-ivory">100% secured, ad-free, and lightning-quick</strong> experience
          directly inside your browser—<strong className="text-ivory">without saving, tracking, or selling your data</strong>.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
          <div className="rounded-2xl border hairline-border bg-canvas/70 p-5 space-y-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="font-heading text-base font-bold text-ivory">Zero Data Storage</h2>
            <p className="text-xs leading-relaxed text-muted">
              Your documents, images, audio, and code stay strictly in your own browser memory. Nothing is uploaded to external servers. Cookies are used only to save your favorite choices—no other data is saved in cookies, and all cookies are stored locally on your browser, never on our servers.
            </p>
          </div>
          <div className="rounded-2xl border hairline-border bg-canvas/70 p-5 space-y-2">
            <Zap className="h-5 w-5 text-gold" />
            <h2 className="font-heading text-base font-bold text-ivory">Ad-Free &amp; Instant</h2>
            <p className="text-xs leading-relaxed text-muted">
              No popups, no paywalls, and no clutter—just clean, modern WebAssembly and browser-native tools built to get your work done in seconds.
            </p>
          </div>
        </div>
      </section>

      {/* Our Mission & Social Care */}
      <section className="rounded-3xl border border-gold/30 bg-surface/80 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-gold">
          <HeartHandshake className="h-6 w-6" />
          <h2 className="font-heading text-xl font-bold text-ivory">Our Mission: Tech With a Heart</h2>
        </div>
        <p className="text-sm leading-relaxed text-muted">
          We are continuously expanding <strong className="text-ivory">900 Tools</strong>—adding smarter, faster utilities every week to make
          everyday tasks effortless for students, creators, developers, and small businesses worldwide.
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Beyond code, <strong className="text-ivory">our mission is rooted in care for society</strong>: as AnantGrow grows, we are committed to
          supporting <strong className="text-gold">community food drives and zero-hunger initiatives</strong>—because true progress means
          no one is left behind, both digitally and at the dinner table.
        </p>
      </section>

      {/* Contact & Contribute */}
      <section className="rounded-2xl border hairline-border bg-surface/60 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-heading text-base font-bold text-ivory flex items-center gap-2">
            <Mail className="h-4 w-4 text-gold" />
            Help Us Grow &amp; Request New Tools
          </h2>
          <p className="text-xs text-muted">
            Have a tool idea or feedback? Reach out to us directly at{' '}
            <a href="mailto:tools@anantgrow.com" className="font-semibold text-gold hover:underline">
              tools@anantgrow.com
            </a>
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gold px-5 text-xs font-bold text-gold-ink hover:bg-gold-hover"
        >
          Explore Tools <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
