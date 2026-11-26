import type { Metadata } from 'next';
import { getLiveTools, CATEGORIES } from '@600tools/tool-registry';
import { ToolsDirectoryClient } from '@/components/ToolsDirectoryClient';

export const metadata: Metadata = {
  title: 'All Verified Tools Directory',
  description: 'Search and launch all live, tested, privacy-first utilities on 900 Tools.',
};

export default async function ToolsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const tools = getLiveTools();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-ivory">All Live Tools</h1>
        <p className="mt-1 text-sm text-muted">
          Only tools that have passed automated functional and output checks are listed here.
        </p>
      </div>
      <ToolsDirectoryClient tools={tools} categories={CATEGORIES} initialQuery={params.q ?? ''} />
    </div>
  );
}
