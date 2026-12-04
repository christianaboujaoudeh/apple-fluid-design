# Threat Modeling — lightweight, proportional

Run this in Phase 6 (Security planning), before writing code for anything that handles accounts,
personal data, money, uploads or privileged actions. It produces a **Security Plan** that the
implementation follows and the final audit checks against.

## Size it to the app

| App | Effort | Output |
| --- | --- | --- |
| Static site, no accounts, no forms | 2 minutes | One line: "No user data or auth; baseline headers + HTTPS only." |
| Single-user app with an account (notes, tracker) | 10 minutes | Assets, trust boundaries, and owner-only data rules |
| Multi-user / shared data / roles / payments | Full template below | Plus STRIDE per entry point |
| Health, finance, children, regulated data | Full template | Plus a recommendation for professional review |

## The Security Plan template

```text
SECURITY PLAN
Assets:            what an attacker wants (accounts, PII, payment data, files, admin powers, API quota, money)
Sensitive data:    each field, its class (public | internal | personal | sensitive | secret), where it is stored
Actors:            anonymous visitor, signed-in user, other user, tenant admin, staff admin, service/cron
Entry points:      screens with forms, API routes, Server Actions, callable functions, webhooks,
                   database direct access (Firestore/Supabase from the client), file uploads, deep links
Trust boundaries:  client ↔ server/database rules; server ↔ third-party APIs; app ↔ OS storage;
                   CI ↔ production; tenant ↔ tenant
Auth decisions:    method (passkeys / email+password+MFA / OAuth provider), session vs token, lifetimes
Authorization:     the rule for every collection/table/endpoint, written as "ACTOR may VERB RESOURCE when CONDITION"
Threats (STRIDE):  table below, only rows that apply
Controls:          what the implementation will do for each threat, and where
Residual risks:    what is accepted, why, and who would need to decide otherwise
Verification:      how each control will be tested (rules unit test, integration test, scanner)
```

## STRIDE prompts — ask per entry point

| Threat | Question | Typical control |
| --- | --- | --- |
| **S**poofing | Can someone act as another user or service? | Strong auth, verified tokens, webhook signatures, App Check / App Attest as an extra signal |
| **T**ampering | Can someone change data they should not, or change it in transit? | Server-side authorization and validation, rules that check `request.resource`, HTTPS, signed payloads |
| **R**epudiation | Could a user deny doing something important? | Audit log of sensitive actions (who, what, when), written server-side |
| **I**nformation disclosure | Can someone read data they should not? | Owner/tenant rules, field-level filtering, no secrets in client, generic errors |
| **D**enial of service | Can someone exhaust resources or run up the bill? | Rate limits, quotas, pagination limits, upload size caps, budget alerts |
| **E**levation of privilege | Can a user become an admin or another tenant? | Roles stored server-side (custom claims, `app_metadata`, a roles table the user cannot write), no client-writable role fields |

## Writing authorization rules as sentences

Before code, write one line per resource. These become rules, policies and tests.

```text
users/{uid}           owner may read/update own profile, except fields role, plan, credits
projects/{id}         members may read; owner and editors may update; only owner may delete
projects/{id}/invites owner may create; invitee may read own invite; nobody may update
admin/*               staff admins (custom claim admin=true) only, server-side only
```

If a line cannot be written, the product decision is missing — ask, do not guess.

## Abuse cases next to use cases

For each primary journey from Phase 2 add one abuse case: "Sign up" → "sign up 10,000 accounts
with a script"; "Share link" → "guess other share links"; "Upload avatar" → "upload a 2 GB file
or an HTML file"; "Apply coupon" → "apply it 50 times concurrently". Each needs a control or an
explicit acceptance.

## Hand-off

- The plan's authorization sentences become Firestore rules / RLS policies / server checks in
  Phase 7, and **tests** in Phase 8 (`security-testing.md`).
- The Phase 10 audit checks the implementation against this plan, not against a generic list.
- Keep the plan in the user's repo as a Markdown file next to their other docs if they want it
  maintained.
