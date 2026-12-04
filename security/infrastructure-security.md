# Infrastructure Security — HTTPS, headers, configuration

ASVS 5.0: V3 Web Frontend Security, V12 Secure Communication, V13 Configuration. OWASP Top
10:2025 A02 Security Misconfiguration.

## Baseline for every web app (including static sites and PWAs)

- HTTPS only; HTTP redirects to HTTPS; certificates auto-renewed (most hosts do this).
- HSTS once HTTPS is solid everywhere on the domain:
  `Strict-Transport-Security: max-age=31536000; includeSubDomains` (add `preload` only after
  reading the preload list requirements — it is hard to undo).
- Security headers:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://api.example.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
```

The CSP above is a **starting point** to adapt: list the real origins for APIs, fonts, images,
Firebase/Supabase endpoints and analytics. Roll out with `Content-Security-Policy-Report-Only`
first, check the console for violations, then enforce. Prefer nonces or hashes over
`'unsafe-inline'` for scripts (Next.js documents a nonce-based CSP in middleware).
`frame-ancestors` replaces `X-Frame-Options` (send both if old browsers matter).

## Where to set headers

| Stack | Mechanism |
| --- | --- |
| Next.js | `headers()` in `next.config.js`, or middleware for nonce CSP |
| Express | `helmet()` (review its defaults), `app.disable('x-powered-by')`, `app.set('trust proxy', 1)` only behind a known proxy |
| Vercel / Netlify / Cloudflare Pages | `vercel.json` headers / `_headers` file |
| Firebase Hosting | `headers` in `firebase.json` |
| Nginx | `add_header … always;` |

Verify the deployed response, not the config: `curl -sI https://your.app` and the browser's
network panel.

## Production configuration

- `NODE_ENV=production`; debug, stack traces, GraphQL playgrounds, source-map **publishing**
  and test routes off (upload source maps to the error tracker privately if needed).
- Separate projects/environments for dev, staging, production (separate Firebase projects,
  Supabase projects, databases, keys). Never test against production data.
- Default accounts and sample data removed; admin consoles not publicly reachable or behind
  SSO + MFA.
- Object storage buckets private by default; public read only on a bucket meant for public
  assets.
- Cloud IAM: no owner/editor roles for runtime service accounts; separate identities per
  service.
- Budget alerts and quotas on cloud projects (cost is a DoS vector).

## Network

- Databases and internal services on private networks or behind provider auth; no public
  admin ports (SSH, DB) open to `0.0.0.0/0`.
- WAF / bot protection for public, abusable endpoints when the host offers it.

## Cookies

`Secure`, `HttpOnly` (for session cookies), `SameSite=Lax` or `Strict`, `__Host-` prefix when
the cookie is host-only with `Path=/`.

## PWA specifics

- Service workers only on HTTPS; scope them narrowly; do not cache authenticated API responses
  or personal data in the Cache API unless the offline feature requires it — and clear on
  logout.
- `manifest.json` contains nothing secret.
