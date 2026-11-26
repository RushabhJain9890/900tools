# 600Tools Security & Resilience Model

## Threat Model & Controls (OWASP Top 10)
1. **XSS & Untrusted Content**:
   - Never render user-uploaded SVG/HTML/Markdown directly in the main origin without strict sanitization or sandboxed `iframe` (`sandbox=""` / `CSP`).
   - Strict Content-Security-Policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and HSTS in production.
2. **SSRF Prevention (Web/SEO & Network Tools)**:
   - Any server-side URL/DNS/SSL/header inspection tool validates scheme (`http:` / `https:` only), resolves DNS first, blocks all private/loopback/link-local/CGNAT/metadata IPv4 & IPv6 ranges (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `::1`, `fc00::/7`, `fe80::/10`), re-validates on every redirect hop, enforces strict connect/read timeouts and response byte caps, and disables raw arbitrary fetch proxies.
3. **File Upload & Archive Safety**:
   - Inspect magic bytes + extension allowlists; reject executables.
   - Enforce per-tool max file sizes and archive decompression ratio/entry limits (zip-bomb protection).
   - Never use user-supplied filenames in filesystem paths (use UUID temp keys + safe `Content-Disposition`).
4. **Admin Authentication (`/admin`)**:
   - Protected by HTTP-only `SameSite=Strict` signed session cookies, scrypt/argon2 password verification, optional TOTP MFA, CSRF origin checks, and audit logging.
   - Never bundled into public client chunks.
5. **Privacy & Logging**:
   - Zero file contents, secrets, or user inputs in server logs or analytics events.
