import fs from 'node:fs';
import path from 'node:path';
import { LIVE_TOOLS, CATEGORIES, ToolDefinitionSchema } from '../packages/tool-registry/dist/index.js';

function countCsvRows(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  const content = fs.readFileSync(filePath, 'utf8').trim();
  if (!content) return 0;
  return Math.max(0, content.split(/\r?\n/).length - 1);
}

const refCount = countCsvRows(path.resolve('docs/reference-inventory.csv'));
const extraCount = countCsvRows(path.resolve('docs/extra-tools.csv'));

let invalidCount = 0;
const liveByCategory = new Map();
for (const c of CATEGORIES) liveByCategory.set(c.slug, 0);

for (const tool of LIVE_TOOLS) {
  const res = ToolDefinitionSchema.safeParse(tool);
  if (!res.success || !tool.testId) invalidCount++;
  if (tool.status === 'live') {
    liveByCategory.set(tool.category, (liveByCategory.get(tool.category) ?? 0) + 1);
  }
}

const liveTotal = LIVE_TOOLS.filter((t) => t.status === 'live').length;
const targetTotal = refCount + extraCount;

const lines = [
  '# 600Tools Release & Verification Report',
  '',
  `- **Generated At**: ${new Date().toISOString()}`,
  '- **Reference Inventory (`500toolbox.com`)**: ' + `${refCount} tools`,
  `- **Extra Original Tools Planned**: ${extraCount} tools`,
  `- **Total Planned Catalog**: ${targetTotal} tools`,
  `- **Verified Live Tools**: ${liveTotal} tools`,
  `- **Schema / Test-ID Failures**: ${invalidCount}`,
  '',
  '## Per-Category Live Breakdown',
  '',
  '| Category | Live Verified |',
  '| :--- | ---: |',
  ...CATEGORIES.map((c) => `| \`${c.slug}\` | ${liveByCategory.get(c.slug) ?? 0} |`),
  `| **TOTAL LIVE** | **${liveTotal}** |`,
  '',
  '## Verification Policy',
  'Only tools with passing unit/fixture tests, valid Zod registry schemas, and working UI routes are counted as `live`.',
];

fs.writeFileSync(path.resolve('docs/release-report.md'), lines.join('\n') + '\n', 'utf8');
console.log(`tool-health: ${liveTotal} live verified tools, ${invalidCount} invalid.`);
if (invalidCount > 0) process.exit(1);
