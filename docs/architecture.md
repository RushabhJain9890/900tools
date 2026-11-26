# 600Tools System Architecture

## Monorepo Layout
- `apps/web`: Next.js App Router (React 19, strict TypeScript, Tailwind CSS) serving SSG/ISR SEO pages, interactive client tool islands, command palette (`Ctrl/Cmd+K`), and protected `/admin` surface.
- `apps/workers`: Isolated Node/Docker worker service for heavy server-side operations (FFmpeg media transcoding, Sharp/libvips batch image pipelines, SSRF-guarded network/DNS/SSL/header checks) with strict timeouts, memory caps, and ephemeral auto-expiring storage.
- `packages/tool-core`: Pure, framework-agnostic TypeScript engines (text, developer, math/finance, date/time, security/crypto, QR/barcode, PDF/image helpers, unit conversions, validators) with Zod schemas and Vitest unit/fixture tests.
- `packages/tool-registry`: Single-source-of-truth typed catalog of all tools, categories, collections, execution modes (`on-device | cloud | external-data`), status (`not-started | implementing | blocked | tested | live`), and `tool-health` verification gates.
- `packages/ui`: Shared accessible UI primitives, Royal Obsidian & Gold design tokens, drag-and-drop file dropzone, copy/download controls, and privacy mode badges.

## Execution & Privacy Architecture
1. **Browser-First (`on-device`)**: Default for text, developer, math, finance, QR, Web Crypto, Canvas/OffscreenCanvas image tools, and `pdf-lib` / `pdf.js` PDF tools. Zero file bytes leave the user's device.
2. **Isolated Cloud (`cloud`)**: Only for tools requiring server binaries (e.g., FFmpeg or SSRF-guarded network probes). Files are validated by magic bytes, size-capped, processed in isolated jobs, and deleted immediately after download/TTL expiry.
3. **External Data (`external-data`)**: Explicitly discloses provider, timestamp freshness, and whether user input is transmitted.

## Future Extension & API Readiness
- `packages/tool-core` and `packages/tool-registry` are strictly decoupled from Next.js/DOM APIs where pure logic applies, enabling future reuse by a Manifest V3 Chrome/Edge extension (`apps/extension`) and authenticated API/MCP endpoints without duplicating tool logic.
