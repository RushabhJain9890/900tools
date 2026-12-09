# Contributing

We welcome reproducible bug reports, documentation corrections, accessibility feedback and useful feature proposals.

**Licensing notice:** No open-source license has been adopted yet. Discuss substantive code contributions and applicable rights with the maintainers before submitting them.

## Reporting issues
Include the tool URL, browser/device, expected and actual results, and safe reproduction steps. Never include credentials or personal data. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Development
1. Discuss significant changes in an issue first.
2. Use Node.js 22+ and npm, and follow the setup in [README.md](README.md).
3. Keep reusable logic in tool-core, metadata in tool-registry, shared UI in packages/ui and web pages in apps/web.
4. Add tests for normal inputs, edge cases and errors.
5. Check keyboard accessibility, responsive behavior and privacy implications.
6. Run available typecheck, test, build and tool-health scripts; disclose any failures.
7. Submit a focused PR with the issue reference, explanation, test results and screenshots for UI changes.

Respect dependency licenses and avoid secrets, unnecessary network transfers and unrelated refactoring. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
