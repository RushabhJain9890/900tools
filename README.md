# 600Tools — Infinite Tools. Infinite Possibilities.

A privacy-first, high-performance utilities platform powered by [AnantGrow](https://www.anantgrow.com/).

## Monorepo Structure
- `apps/web`: Next.js App Router frontend (`https://tools.anantgrow.com/`)
- `apps/workers`: Isolated Node/Docker worker for SSRF-guarded network probes & heavy media jobs
- `packages/tool-core`: Pure TypeScript tool engines with Vitest unit & fixture tests
- `packages/tool-registry`: Single-source-of-truth Zod-validated catalog & categories
- `packages/ui`: Shared Royal Obsidian & Gold UI primitives and brand assets
- `docs/`: Live reference inventory, coverage matrix, architecture, design system, security model, SEO plan, and release report

## Quick Start
```bash
npm install
npm run build
npm test
npm run tool-health
npm run dev
```

## Canonical Domain & Redirects
- Canonical origin is configured via `NEXT_PUBLIC_CANONICAL_ORIGIN` (default `https://tools.anantgrow.com`).
- Requests arriving on `600tools.com` / `www.600tools.com` (via `REDIRECT_FROM_HOSTS`) are permanently redirected (`308`) to the canonical host preserving path and query string.
