# 600Tools SEO & AnantGrow Traffic Strategy

## Canonical & Domain Migration Plan
- **Canonical Origin**: Configurable via `NEXT_PUBLIC_CANONICAL_ORIGIN` (default `https://tools.anantgrow.com`).
- **Secondary Domain Redirect**: When `600tools.com` / `www.600tools.com` is pointed to the deployment, middleware issues a permanent `308` redirect preserving the exact path and query string to `https://tools.anantgrow.com/...`, preventing duplicate indexation.
- **Future Primary Migration**: Flipping `NEXT_PUBLIC_CANONICAL_ORIGIN=https://600tools.com` updates canonicals, sitemaps, structured data, and reverses redirects cleanly.

## Indexation & Quality Rules
- Only `live` tools (passing automated `tool-health` checks) are included in `/sitemap.xml` and marked `index, follow`.
- Search result pages (`/tools?q=...`) and unimplemented/blocked tools are excluded from sitemaps (`noindex`).
- Each live tool page includes SSR/SSG indexable explanation: purpose, inputs/outputs, step-by-step usage, real limitations, privacy mode, FAQ, `BreadcrumbList` + `WebApplication` JSON-LD, and related-tools internal links.
- Discreet `Powered by AnantGrow` attribution in footer and `/about`; contextual opt-in consultation CTAs appear only after tool results on relevant business/marketing/SEO/brand tools.
