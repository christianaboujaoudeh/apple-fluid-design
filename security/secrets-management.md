# Secrets Management

ASVS 5.0: V13 Configuration, V11 Cryptography. OWASP Top 10:2025 A02, A04. MASVS-STORAGE,
MASVS-RESILIENCE.

## Rule

Anything in a browser bundle, a mobile app binary, a public repo, a log, or a URL is public.
A secret is a value that **grants access or spends money by itself**; it must live only on a
server or in a secret store.

## Is this value a secret? (do not misclassify)

| Value | Secret? | Why / what protects it |
| --- | --- | --- |
| Firebase web/iOS/Android config (`apiKey`, `authDomain`, `projectId`, `appId`, `messagingSenderId`) | **No** | It identifies the project. Security comes from Firestore/Storage rules, Auth settings and App Check. Still restrict the key's allowed APIs and referrers/app IDs in Google Cloud console. |
| Supabase URL + anon / publishable key | **No** | Designed for clients; safe **only if RLS is enabled with correct policies** |
| Supabase service_role / secret key | **Yes — CRITICAL if exposed** | Bypasses RLS |
| Firebase Admin service-account JSON (`private_key`) | **Yes — CRITICAL** | Full project access, bypasses rules |
| Stripe publishable key `pk_…` | No | Stripe `sk_…` / restricted `rk_…` keys: **Yes** |
| Google Maps / Places browser key | Public by design | Restrict by HTTP referrer / app ID and API; set quotas — otherwise someone else spends your budget |
| OpenAI / Anthropic / other LLM API keys | **Yes** | Spend money and access data; never in client code — proxy through your server with per-user limits |
| OAuth client ID | No | OAuth client **secret**: Yes (server only; mobile/SPA use PKCE without a secret) |
| Webhook signing secrets, JWT signing keys, DB connection strings with passwords, SMTP passwords, Twilio auth tokens | **Yes** | |
| Convex deployment URL | No | `CONVEX_DEPLOY_KEY`: Yes |
| Sentry DSN | Generally not | Allows sending events only; rate-limit / filter |

When unsure, read the provider's documentation for that key type and say which you relied on.

## Framework exposure rules — a variable becomes public when…

| Framework | Exposed to the client |
| --- | --- |
| Next.js | Any `NEXT_PUBLIC_*` variable, and anything imported into a Client Component |
| Vite (React/Vue/Svelte) | Any `VITE_*` variable |
| Create React App | Any `REACT_APP_*` variable |
| Nuxt | `runtimeConfig.public` |
| Expo / React Native | `EXPO_PUBLIC_*`, anything in JS bundle or `app.json`/`app.config` extra |
| Flutter | `--dart-define` values and assets — compiled into the app |
| iOS / Android | `Info.plist`, `xcconfig`, `BuildConfig`, `strings.xml`, bundled files |

A secret with a public prefix (e.g. `NEXT_PUBLIC_OPENAI_KEY`, `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`)
is a CRITICAL finding. Obfuscation in mobile binaries is not protection.

In Next.js, add `import 'server-only'` to modules that read secrets so an accidental client
import fails the build.

## Where secrets live

- **Local dev:** `.env.local` / `.env` listed in `.gitignore`; commit a `.env.example` with
  names and dummy values only.
- **Hosting:** the platform's encrypted environment variables (Vercel, Netlify, Cloudflare,
  Render, Fly) — scoped per environment (preview ≠ production).
- **Cloud functions:** Firebase `defineSecret()` (Cloud Secret Manager) rather than plain
  config; Supabase Edge Function secrets (`supabase secrets set`); Convex dashboard
  environment variables.
- **CI:** repository/environment secrets; prefer OIDC federation to cloud providers over
  long-lived keys (`deployment-security.md`).
- **Mobile:** no third-party secret belongs in the app. Use your backend; for per-user tokens
  use Keychain/Keystore.

## Finding exposed secrets (audit)

1. Scan the working tree and history with a secret scanner if available: `gitleaks detect`,
   `trufflehog git file://. --only-verified` (verified mode contacts providers — ask first), or
   GitHub secret scanning on the repo.
2. Grep: `sk_live`, `sk-`, `-----BEGIN`, `private_key`, `service_role`, `SECRET`, `PASSWORD=`,
   `Authorization: Bearer` literals, `api_key =`, `.env` files tracked by git
   (`git ls-files | grep -i env`).
3. Check build output if present (`.next/static`, `dist/`, `build/`) for strings that should
   be server-only.
4. Report without printing the full value (first 4 characters + location).

## When a secret leaked

1. **Rotate/revoke it at the provider first** — deleting the line does not help; it is in git
   history, forks, caches and possibly already scraped.
2. Replace it with an environment variable / secret store reference.
3. Check the provider's logs for misuse in the exposure window.
4. Optionally purge history (`git filter-repo`) — this rewrites published history and needs the
   owner's decision; it never replaces rotation.
5. Add a pre-commit/CI secret scan to stop recurrence.
