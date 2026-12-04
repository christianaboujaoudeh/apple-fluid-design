# Security Quality Engine (100 points)

One of three independent quality gates (see `checklists/release-gates.md`). Score only what you
inspected. Mark each category **V** (verified: read the code/config and, where possible, ran a
test or scanner) or **E** (estimated from partial evidence). A category you could not inspect at
all is **N/A — not assessed**, scored out of nothing, and listed under "Not checked". Never fill
it with a guess.

## Gates that override the number

| Condition | Effect |
| --- | --- |
| Any open **CRITICAL** finding | Security result = **FAIL**, whatever the score. Not production-ready. |
| Any open **HIGH** finding | Score capped at 69; not production-ready until fixed or explicitly accepted by the owner |
| Authorization not inspected for an app with user data | Overall label cannot be better than "Partly estimated"; release decision is "not assessed" |
| A finding is only Likely / Unverified | Count it, label it, and list the check that would confirm it |

## 1. Authentication — 15

| Pts | Check |
| --- | --- |
| 4 | Managed provider or correct password hashing (Argon2id/scrypt/bcrypt/PBKDF2 with current parameters) |
| 3 | Sessions/tokens: secure cookie flags or verified tokens (signature, `exp`, `aud`, `iss`), rotation, revocation on logout/reset |
| 3 | Login, reset and sign-up resist enumeration and brute force (rate limits) |
| 3 | Reset tokens single-use, short-lived, hashed; step-up for sensitive actions |
| 2 | MFA / passkeys offered where risk warrants |

## 2. Authorization — 20

| Pts | Check |
| --- | --- |
| 6 | Every data read/write is authorized server-side or in database rules for the specific object |
| 5 | No IDOR: tested other-user / other-tenant access fails |
| 4 | Privileged fields and roles are server-controlled; no mass assignment |
| 3 | Admin functions separated, checked, logged |
| 2 | Tests exist for allowed and denied cases |

## 3. Database security — 15

| Pts | Check |
| --- | --- |
| 5 | Rules/RLS deny by default; none open (`if true`, `using (true)`, test mode) on non-public data |
| 4 | Ownership/membership checks in rules or policies; write validation |
| 3 | Parameterized queries; no raw interpolation |
| 3 | Least-privilege DB credentials; admin access protected; views/functions do not bypass policies |

## 4. API security — 15

| Pts | Check |
| --- | --- |
| 4 | Every endpoint/action/function authenticates and authorizes |
| 4 | Schema validation with size limits; server-side business rules |
| 3 | Rate limits on auth and expensive endpoints |
| 2 | Generic errors that fail closed; no stack traces |
| 2 | CORS exact allowlist (or none); webhooks signature-verified |

## 5. Data protection — 10

| Pts | Check |
| --- | --- |
| 3 | HTTPS/ATS everywhere; secure local storage (Keychain/Keystore/secure-store) for tokens |
| 3 | Sensitive data minimized, not over-returned by APIs |
| 2 | Logs exclude secrets and personal data; security events logged |
| 2 | Retention / deletion defined; privacy disclosures consistent with behaviour |

## 6. Secrets management — 10

| Pts | Check |
| --- | --- |
| 5 | No secrets in client bundles, mobile binaries, repo or history (public identifiers correctly not counted) |
| 3 | Secrets in a secret store / host env vars, separated per environment |
| 2 | `.env` ignored, `.env.example` provided; secret scanning in place |

## 7. Vulnerability exposure — 10

| Pts | Check |
| --- | --- |
| 4 | No injection, XSS, SSRF, path traversal, unsafe deserialization or unsafe uploads in inspected code |
| 4 | Dependency scan run; no reachable high/critical advisories in runtime dependencies |
| 2 | Lockfile committed; dependencies minimal and maintained |

## 8. Deployment security — 5

| Pts | Check |
| --- | --- |
| 2 | Security headers / CSP present (verified on a response if possible) |
| 2 | Production config: debug off, environments separated, rules deployed with code |
| 1 | CI least privilege; actions pinned; release builds hardened |

## Score sheet

```text
Category                  Score   V/E/N/A   Notes
1 Authentication          __/15
2 Authorization           __/20
3 Database security       __/15
4 API security            __/15
5 Data protection         __/10
6 Secrets management      __/10
7 Vulnerability exposure  __/10
8 Deployment security     __/5
TOTAL                     __/assessed points  (→ normalized __/100)   Verified | Partly estimated | Estimated
Open findings:  CRITICAL n · HIGH n · MEDIUM n · LOW n · INFO n
Gate:           PASS | FAIL (open CRITICAL) | BLOCKED (open HIGH)
Checks run:     …   Not checked: …
```

When categories are N/A, report the raw total over the points actually assessed and the
normalized value, e.g. `62/75 assessed (83/100)`, so nobody reads an unassessed area as passed.

| Normalized | Reading (only when the gate is PASS) |
| --- | --- |
| 90–100 | Strong for the inspected scope |
| 80–89 | Acceptable; fix MEDIUMs soon |
| 70–79 | Needs work before launch |
| < 70 | Significant gaps |
