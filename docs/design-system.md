# 600Tools Design System — Royal Obsidian & Gold

## Brand Identity
- **Product Name**: `600Tools`
- **Tagline**: *Infinite Tools. Infinite Possibilities.*
- **Parent Attribution**: *A product by [AnantGrow](https://www.anantgrow.com/)*
- **Logo Motif**: Original geometric infinite-loop mark (`∞` + precision tool-facet geometry) paired with clean `600Tools` wordmark. Available in dark, light, monochrome, SVG, favicon, app icon, and OG image variants.

## Color Tokens
### Dark Mode (Default — Royal Obsidian)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#101116` | Primary page background |
| `--bg-surface` | `#181A22` | Cards, panels, tool workspace |
| `--bg-elevated` | `#30313B` | Secondary graphite surfaces, inputs, hover states |
| `--text-primary` | `#F6F0E5` | Warm ivory primary text (WCAG AAA on `#101116`) |
| `--text-secondary` | `#B8B2A6` | Muted ivory secondary labels (WCAG AA >= 4.5:1) |
| `--accent-gold` | `#D9B76E` | Signature premium gold accent, active borders, CTAs |
| `--accent-gold-hover` | `#E6CA8A` | Hover highlight for gold interactive elements |
| `--accent-gold-ink` | `#101116` | Text on solid gold buttons (high contrast) |
| `--border-subtle` | `rgba(246, 240, 229, 0.10)` | Hairline borders |
| `--border-gold` | `rgba(217, 183, 110, 0.35)` | Focused / featured borders |
| `--status-success` | `#34D399` | Verified / On-device / Success |
| `--status-warning` | `#FBBF24` | Cloud processing / Size warning |
| `--status-error` | `#F87171` | Validation / Error states |
| `--status-info` | `#60A5FA` | External data / Info |

### Light Mode (Warm Ivory & Graphite)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F6F0E5` | Warm ivory page background |
| `--bg-surface` | `#FFFFFF` | Crisp elevated tool cards |
| `--bg-elevated` | `#ECE5D8` | Secondary surfaces & inputs |
| `--text-primary` | `#101116` | Deep obsidian primary text |
| `--text-secondary` | `#4A4B57` | Graphite secondary text (WCAG AA) |
| `--accent-gold` | `#9A7424` | Deepened antique gold for >= 4.5:1 contrast on light surfaces |
| `--accent-gold-ink` | `#FFFFFF` | Text on solid gold buttons in light mode |

## Typography (Aligned with AnantGrow)
- **Heading (`--font-heading`)**: `Manrope` (600, 700, 800) — clean geometric SaaS precision.
- **Body (`--font-body`)**: `Inter` (400, 500, 600) — high-legibility UI & documentation.
- **Editorial Accent (`--font-editorial`)**: `Cormorant Garamond` (500, 600, italic) — restrained luxury accents on brand hero/taglines.
- **Monospace (`--font-mono`)**: `JetBrains Mono` / system mono — code, JSON, hashes, regex, tabular numbers.

## Motion & Accessibility
- **WCAG 2.2 AA** target across all interactive controls, focus rings (`2px solid var(--accent-gold)`), and `44px` minimum touch targets on mobile.
- Respect `prefers-reduced-motion: reduce` by disabling non-essential transitions.
- Short, GPU-composited (`transform`, `opacity`) microinteractions only (`150ms-200ms`).
