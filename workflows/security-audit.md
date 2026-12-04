# Workflow: Security Audit

Triggered by "audit my application security", "is my app secure?", "check my Firebase rules",
"review this for vulnerabilities", or as the security part of Phase 10. Load
`security/security-principles.md` first; load topic files as the steps reach them.

Stay within **safe, local, read-only** checks unless the user agrees to more
(`security/security-principles.md` → Rules of engagement).

## 1. Map the architecture

- Read the README, package manifests, config files (`firebase.json`, `supabase/`, `convex/`,
  `next.config.*`, `vercel.json`, `Dockerfile`, CI workflows), entry points and routes.
- Write a short **architecture note**: clients (web, iOS, Android), backend(s), database(s),
  auth provider, storage, third-party APIs, hosting, CI. Draw the trust boundaries.
- State scope: what is in the repo, what is not (deployed rules, dashboard settings, cloud IAM).

## 2. Identify the stack → pick references

| Found | Load |
| --- | --- |
| `firebase.json`, `firestore.rules`, Firebase SDK imports | `security/firebase-security.md` |
| `@supabase/*`, `supabase/migrations` | `security/platform-security.md` (Supabase), `security/database-security.md` |
| `convex/` | `security/platform-security.md` (Convex) |
| Next.js / Express / Nuxt / other server | `security/api-security.md`, `security/platform-security.md` |
| SwiftUI / UIKit / React Native / Flutter | `security/platform-security.md`, `security/data-protection.md` |

## 3–9. Inspect

| Step | Area | Key questions | Reference |
| --- | --- | --- | --- |
| 3 | Authentication | Provider or custom? Password hashing, reset flow, session/token handling, MFA, logout | `security/authentication.md` |
| 4 | Authorization | For each data type: who can read/write it, enforced where? Admin paths? Tenant isolation? IDOR on every ID parameter | `security/authorization.md` |
| 5 | Database security | Rules / RLS / function checks; open rules; client-writable privileged fields; raw queries | `security/database-security.md` |
| 6 | API endpoints | Enumerate routes, Server Actions, functions, webhooks; auth + validation + authorization + rate limits + errors + CORS on each | `security/api-security.md`, `security/input-validation.md`, `security/secure-coding.md` |
| 7 | Exposed secrets | Tracked env files, public env prefixes, hard-coded keys, service accounts, build output, git history | `security/secrets-management.md` |
| 8 | Dependencies | Lockfile present? Advisories, reachable or not, dev vs runtime | `security/dependency-security.md` |
| 9 | Deployment configuration | Headers, HTTPS, debug flags, environments, CI permissions, mobile release flags | `security/infrastructure-security.md`, `security/deployment-security.md` |

Work from evidence: for each concern open the actual file and line. Trace data from entry point
to sink before calling something injectable.

## 10. Run available safe checks

Try, record the outcome of each, and do not stop the audit if a tool is missing:
`npm audit --omit=dev --json` (or the ecosystem's equivalent), `osv-scanner`,
`gitleaks detect`, `semgrep`, existing test suites, rules tests on the emulator. Write quick
proof tests for suspected authorization holes when an emulator or test DB is available
(`security/security-testing.md`).

## 11. Report

```markdown
## Security audit: <app>   (date, commit)

**Scope:** what was inspected · **Not in scope / not visible:** deployed rules, dashboards, IAM, …
**Stack:** …
**Summary:** n CRITICAL · n HIGH · n MEDIUM · n LOW · n INFO — production-ready: no / yes with conditions

### Findings
#### [CRITICAL] F1 — Firestore rules allow any client to read and write all user documents
- Component: firestore.rules:5
- Category: A01:2025 Broken Access Control · ASVS V8
- Impact: anyone with the public config can download or modify every user's profile
- Evidence: `allow read, write: if true;` (rules emulator test in tests/rules.test.ts fails as user B reading user A)
- Confidence: Confirmed (emulator test)
- Remediation: owner-only rules with field allowlist (diff below)
- Verification: Fixed and re-tested ✓ | Fix proposed, not applied | Not verifiable here (why)

### Checks run
| Check | Result |
| npm audit --omit=dev | 2 high (see F4, F5) |
| gitleaks | not installed — not run |

### Not checked
- …

### Security Quality score (checklists/security-quality.md)
```

Order findings by severity, then by confidence. Every finding has all six fields:
description, affected component, impact, evidence, remediation, verification status — plus
confidence. Group duplicates (one finding, many locations).

## 12. Remediate

Fix in priority order when the user asks for fixes (or when the task is "audit and fix"):
CRITICAL and HIGH first. Each fix uses the platform mechanism, is minimal, and does not weaken
anything else. Leaked secrets: tell the user to rotate — code changes do not un-leak them.
Rewriting git history or changing cloud/dashboard settings is the user's decision; give exact
steps.

## 13. Verify

Re-run the proof test or scanner for each fix and update its Verification status. Then score
with `checklists/security-quality.md`. Never write "the app is secure"; write "no open CRITICAL
or HIGH findings in the inspected scope" when that is true, and list what was not inspected.

## Proportion

A 200-line hobby app gets a one-page report. A multi-tenant SaaS gets the full report with an
architecture note. Do not pad reports with generic advice unrelated to the code.
