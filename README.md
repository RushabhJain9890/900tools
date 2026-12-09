# 900 Tools by AnantGrow

**Infinite Tools. Infinite Possibilities.**

[Live platform](https://tools.anantgrow.com/) · [Microsoft Edge extension](https://microsoftedge.microsoft.com/addons/detail/anantgrows-tools-%E2%80%94-insta/fgmacjlljepcailpkkneaebaikchcihg) · [Our mission](MISSION.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

900 Tools is a free, ad-free, privacy-first digital utility platform for developers, students, creators, educators and small businesses. Our mission is to make everyday digital work accessible without unnecessary subscriptions, advertising or exposure of sensitive information.

The public website advertises 915 active utilities, including developer tools, PDF and image utilities, text processing, security, calculators, business and web tools. This is a website-reported catalog count, not an independently verified test result.

## Browser extension

Access AnantGrow's Tools through the [Microsoft Edge Add-ons listing](https://microsoftedge.microsoft.com/addons/detail/anantgrows-tools-%E2%80%94-insta/fgmacjlljepcailpkkneaebaikchcihg).

## Principles

- Prefer browser-local processing where practical.
- Clearly disclose cloud processing and external data requirements.
- Prioritize accessibility, reliable results, maintainable code and transparent development.
- Welcome constructive feedback and community participation.
- Measure real progress rather than inflate usage or impact claims.

## Architecture

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js App Router frontend |
| `apps/workers` | Isolated worker design for heavy media and network jobs |
| `packages/tool-core` | TypeScript utility engines and tests |
| `packages/tool-registry` | Validated tool catalog and execution metadata |
| `packages/ui` | Shared UI components |
| `docs/` | Architecture, security and historical reports |

Some internal package identifiers and historical documentation still use 600Tools. Renaming these requires a separately tested migration.

## Local development

Requires Node.js 22 or newer and npm.

```bash
git clone https://github.com/RushabhJain9890/900tools.git
cd 900tools
npm install
npm run build
npm test
npm run tool-health
npm run dev
```

Additional checks include `npm run typecheck` and `npm run test:e2e`. Report failures with reproduction steps; these commands have not been independently validated for this documentation update.

The canonical website is https://tools.anantgrow.com/. The canonical origin is configured through `NEXT_PUBLIC_CANONICAL_ORIGIN`; legacy redirect hosts are configured through `REDIRECT_FROM_HOSTS`.

## Community and trust

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md). Report ordinary bugs through [GitHub issues](https://github.com/RushabhJain9890/900tools/issues). General feedback: tools@anantgrow.com.

Historical coverage and release reports contain different catalog counts. We plan to reconcile them using reproducible registry and health checks. The architecture documents describe intended controls, not an independent security audit.

## Licensing

This public repository currently has no detected open-source license. Public visibility does not automatically grant reuse or redistribution rights. See [LICENSE-STATUS.md](LICENSE-STATUS.md). A license decision is pending maintainer review.

A product by [AnantGrow](https://anantgrow.com/).
