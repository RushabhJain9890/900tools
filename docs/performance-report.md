# 600Tools Performance Report (Measured)

## Production Build Metrics (`next build` — Next.js 15.5.29)
- **Compilation**: 7.0s
- **Static Pages Generated**: 78/78 SSG routes
- **Shared First Load JS**: `103 kB`
- **Home (`/`) First Load JS**: `108 kB` (page chunk `1.38 kB`)
- **Directory (`/tools`) First Load JS**: `109 kB` (page chunk `2.63 kB`)
- **Category & Collection Pages**: `106 kB` (page chunk `168 B`)
- **Tool Pages (`/tool/[slug]`)**: `143 kB` (heavy media engines like `pdf-lib` are dynamically imported on demand via `next/dynamic` with `ssr: false`)

## Performance Budget & Architecture Controls
- Zero homepage 3D libraries or render-blocking third-party scripts.
- Self-hosted Google Fonts (`Manrope`, `Inter`, `Cormorant Garamond`, `JetBrains Mono`) via `next/font/google` with `display: swap`.
- Media engines (`pdf-lib`, Canvas compression) are lazy-loaded only on media tool routes.
- Lighthouse CI / real-device mobile CWV profiling is pending deployment to `https://tools.anantgrow.com/`.
