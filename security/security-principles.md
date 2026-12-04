# Security Principles — the hub of the security engine

Read this first whenever the security engine is active. It says what to load next, how to
classify findings, and which claims you may and may not make.

## When the engine is active

| Situation | What to do |
| --- | --- |
| Building anything with accounts, user data, payments, uploads, an API, a database, or secrets | Phase 6 (Security planning) of the main workflow: `threat-modeling.md` plus the topic files the plan touches |
| "Audit my application security", "is this secure?", "review the security of…" | `workflows/security-audit.md` |
| Writing code that touches auth, data access, user input, files, or outbound requests | Apply the matching topic file while writing, not afterwards |
| A static marketing page, a pure UI component, a design-only task | Say in one line that there is no security surface beyond the defaults in `infrastructure-security.md` (headers, HTTPS), and move on |

## Load by topic (progressive disclosure)

| Touching… | Load |
| --- | --- |
| Sign-up, login, passwords, MFA, passkeys, sessions, tokens, logout | `authentication.md` |
| Roles, admins, "my data only", teams/tenants, IDs in URLs | `authorization.md` |
| Firestore, Supabase/Postgres, Convex, SQL/NoSQL queries, RLS | `database-security.md` |
| Endpoints, Server Actions, Cloud Functions, CORS, rate limits | `api-security.md` |
| Any user-controlled input reaching HTML, SQL, shell, files, URLs | `input-validation.md`, `secure-coding.md` |
| Personal data, encryption, local storage on device, logs, retention | `data-protection.md` |
| Packages, lockfiles, CVEs, supply chain | `dependency-security.md` |
| API keys, `.env`, service accounts, "is this key secret?" | `secrets-management.md` |
| Headers, HTTPS, hosting, cloud config, CI/CD | `infrastructure-security.md`, `deployment-security.md` |
| Firebase anywhere in the stack | `firebase-security.md` |
| Framework-specific mechanisms (Next.js, Supabase, SwiftUI, Flutter…) | `platform-security.md` |
| Proving it works: tests, scanners, the security score | `security-testing.md`, `checklists/security-quality.md` |

Typical load: this file + 2–4 topic files. Never load all of them for a small task.

## Principles

1. **The server is the only trust boundary you control.** Client code, mobile binaries, hidden
   buttons, disabled fields and route guards are UX. Every read and write is authorized where
   the data lives (server, database rules, RLS policy).
2. **Deny by default.** New tables, collections, buckets, endpoints and roles start closed and
   are opened for a named actor and purpose.
3. **Least privilege everywhere**: database roles, service accounts, API keys, CI tokens,
   cloud IAM, admin features.
4. **Use the platform's mechanism** before writing your own: Firestore rules, Supabase RLS,
   Convex auth in each function, Keychain, ASWebAuthenticationSession, framework CSRF and
   escaping. Generic advice is the fallback, not the default.
5. **Secrets never reach the client.** Anything shipped to a browser or a mobile binary is
   public. See `secrets-management.md` for what is and is not a secret.
6. **Validate at the boundary, encode at the sink.** Parse input into typed values on arrival;
   encode for the context (HTML, SQL parameter, shell argument, URL) where it is used.
7. **Fail closed and quietly.** Errors deny access and show the user a generic message; detail
   goes to server logs without secrets or personal data.
8. **Security is part of the design.** Sign-in, permission prompts, error and lockout states,
   re-authentication for sensitive actions, and privacy copy are designed screens with the same
   craft as the rest of the app.

## Standards this engine is grounded in

| Standard | Version used | Use it for |
| --- | --- | --- |
| OWASP Top 10 | 2025 | Risk vocabulary in reports (A01–A10) |
| OWASP ASVS | 5.0.0 (May 2025) | Web/API verification requirements, chapters V1–V17; levels L1–L3 |
| OWASP MASVS | 2.1.0 | Mobile control groups: STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE, PRIVACY |
| OWASP MASTG | 2.0.0 | How to test the MASVS controls on iOS/Android |
| OWASP Cheat Sheet Series | current | Concrete parameters (password hashing, sessions, headers) |
| Vendor docs | current | Firebase, Supabase, Convex, Next.js, Apple, Android, Flutter mechanisms |

OWASP Top 10:2025 categories, for tagging findings: A01 Broken Access Control · A02 Security
Misconfiguration · A03 Software Supply Chain Failures · A04 Cryptographic Failures ·
A05 Injection · A06 Insecure Design · A07 Authentication Failures · A08 Software or Data
Integrity Failures · A09 Security Logging and Alerting Failures · A10 Mishandling of
Exceptional Conditions.

ASVS 5.0 chapters: V1 Encoding and Sanitization · V2 Validation and Business Logic · V3 Web
Frontend Security · V4 API and Web Service · V5 File Handling · V6 Authentication · V7 Session
Management · V8 Authorization · V9 Self-contained Tokens · V10 OAuth and OIDC · V11
Cryptography · V12 Secure Communication · V13 Configuration · V14 Data Protection · V15 Secure
Coding and Architecture · V16 Security Logging and Error Handling · V17 WebRTC.

Cite a category or chapter when it helps the reader find more. Do **not** cite specific
requirement numbers unless you have read them in the current standard, and never state that an
app "complies with" ASVS, MASVS, SOC 2, HIPAA, GDPR or PCI DSS — compliance is an assessment
by a qualified party. Say "addresses the ASVS V8 authorization requirements we checked".

## Severity

| Level | Meaning | Examples |
| --- | --- | --- |
| CRITICAL | Remotely exploitable now, no special access, leads to mass data exposure, account takeover, or code execution | Firestore `allow read, write: if true` on user data; service-role key in client bundle; SQL injection on a public endpoint; auth bypass |
| HIGH | Exploitable with an ordinary account or modest effort; serious impact on other users or the system | IDOR on another user's records; any signed-in user can call an admin function; JWT signature not verified; stored XSS |
| MEDIUM | Needs specific conditions, or limited impact | Missing rate limit on login; verbose errors with stack traces; missing CSP with no known injection; weak password policy |
| LOW | Defense-in-depth gaps | Missing `Referrer-Policy`; long session lifetime on a low-risk app; outdated dependency with no reachable vulnerability |
| INFORMATIONAL | Not a vulnerability; a note | Firebase web `apiKey` in client code (expected); a hardening idea; a check that could not be run |

Adjust for context and say why: the same missing check is CRITICAL on a health app and MEDIUM
on a public recipe list.

## Confidence — every finding carries one

- **Confirmed** — reproduced (a request, a rules-test, a script) or the code path is
  unambiguous and fully read. Say which.
- **Likely** — the vulnerable pattern is present but a control elsewhere (middleware, a proxy,
  deployed rules that differ from the repo) could not be ruled out.
- **Unverified assumption** — depends on configuration you could not see (dashboard settings,
  deployed rules, cloud IAM). State exactly what to check.

Never present Likely or Unverified as Confirmed. Never say an application **is secure**: say
what was checked, what was found, and what was not checked. Passing scanners and tests means
those checks passed, nothing more.

## Rules of engagement

- Only run **safe, local, read-only** checks without asking: reading code, `npm audit`,
  `pip-audit`, `osv-scanner`, secret scanners over the working tree, rules unit tests against
  the emulator, linters. Ask before anything that sends traffic to a deployed system, and never
  scan or probe systems the user does not own.
- Do not print secrets you find. Show the file, line, variable name and the first 4 characters.
- Do not "fix" by weakening something else (e.g. widening CORS to silence an error, disabling
  RLS to make a query work, adding `--no-verify`).
- If a fix needs a key rotation, say so explicitly: removing a leaked key from code does not
  un-leak it.
