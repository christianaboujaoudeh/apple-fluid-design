# Release Gates — three independent quality engines

| Engine | Checklist | Answers |
| --- | --- | --- |
| Design Quality | `checklists/design-quality.md` | Is it clear, beautiful, Apple-grade, accessible? |
| Engineering Quality | `checklists/engineering-quality.md` | Is it well built, fast, resilient, tested? |
| Security Quality | `checklists/security-quality.md` | Can it be trusted with users' data and money? |

## Rules

1. **Each engine scores separately.** Never average them into one number. A 96 design score says
   nothing about authorization.
2. **Gates beat scores.** Production-ready requires: Security gate PASS (no open CRITICAL, no
   open HIGH unless the owner explicitly accepts it in writing), Engineering gate PASS (builds,
   main-path tests pass), Design total ≥ 85 with no open Critical accessibility failure.
3. **Critical security findings are reported first**, above design and engineering results,
   in any final report.
4. **No fabricated scores.** An engine or category that was not inspected is "Not assessed",
   with the reason. A design-only task reports the Design engine and says the other two were
   out of scope.
5. **Verified vs Estimated** applies to every engine. Passing automated tests or scanners is
   evidence for those checks only, never proof that the app is secure or bug-free.

## Which engines run

| Task | Design | Engineering | Security |
| --- | --- | --- | --- |
| Design concept / mockup only | ✓ | — | — (one line: security surface noted for later) |
| Building a screen or component without data/auth | ✓ | ✓ | Baseline only (no secrets, safe rendering) |
| Building a feature with accounts, data, APIs, payments, uploads | ✓ | ✓ | ✓ |
| "Audit my application security" | — | — | ✓ (`workflows/security-audit.md`) |
| Final audit (Phase 10) of an app | ✓ | ✓ | ✓ |

## Final report header

```text
RELEASE GATES
Security     PASS | FAIL | BLOCKED | Not assessed   score __ (V/E)   open: C n · H n · M n · L n
Engineering  PASS | FAIL | Not assessed             score __ (V/E)
Design       ≥85 ✓ | refine | Not assessed           score __ (V/E)
Production-ready: yes | no — because <first failing gate>
```

If any CRITICAL security finding is open, the first line of the report after this header names
it.
