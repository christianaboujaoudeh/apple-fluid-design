# Engineering Quality Engine (100 points)

One of three independent quality gates (see `checklists/release-gates.md`). Mark each category
**V** (verified: ran it, measured it, or read all the relevant code), **E** (estimated), or
**N/A — not assessed**. Unassessed categories are listed, not guessed.

**Gates:** a build that does not compile or run, or failing tests on the main path → **FAIL**
regardless of score. Data loss on a normal path (unsaved edits, failed writes reported as
success) caps the total at 59.

## 1. Architecture — 15

| Pts | Check |
| --- | --- |
| 4 | Clear layers: UI, state, data access, services; server-only code separated from client code |
| 4 | Data flow is one-directional and predictable (SwiftUI `@Observable`/state, React state/server components, Riverpod/Bloc…) |
| 4 | Fits the stack's idioms; no framework fought or reimplemented |
| 3 | Boundaries match the Security Plan (authorization where data lives) |

## 2. Code quality and maintainability — 15

| Pts | Check |
| --- | --- |
| 4 | Readable names, small focused units, no dead code or commented-out blocks |
| 4 | Types used (TypeScript strict, Swift, Dart null safety); no `any`/force-unwrap on untrusted data |
| 4 | Tokens/components reused; no copy-pasted variants |
| 3 | Lint/format clean with the project's tools |

## 3. Performance — 15

| Pts | Check |
| --- | --- |
| 4 | Lists virtualized/lazy; images sized and lazy-loaded; no N+1 queries |
| 4 | Animation on transform/opacity (web) or system animation APIs; no layout thrash; 60/120 fps on target devices — measured if possible |
| 4 | Web: Core Web Vitals in budget (LCP, INP, CLS) or bundle size justified; mobile: launch time and memory reasonable |
| 3 | Network: caching, pagination, no redundant fetches |

## 4. Responsiveness and resilience — 15

| Pts | Check |
| --- | --- |
| 4 | Works across the target size classes / breakpoints and orientations |
| 4 | Loading, empty, offline and slow-network states exist and are designed |
| 4 | Input never blocked by work on the main thread |
| 3 | Concurrency handled (double submit, races, cancellation) |

## 5. Error handling — 15

| Pts | Check |
| --- | --- |
| 5 | Every async call handles failure; errors surface to the user in designed, actionable states |
| 4 | Fail-closed on security-relevant errors; no swallowed exceptions |
| 3 | Retries with backoff where idempotent; timeouts on outbound calls |
| 3 | Errors reported to logs/monitoring without secrets or personal data |

## 6. Testing — 15

| Pts | Check |
| --- | --- |
| 5 | Tests for core logic and the primary journeys (unit + integration or UI) |
| 4 | Authorization/rules tests (shared with the security engine) |
| 3 | Tests run in CI and pass |
| 3 | Accessibility and visual checks where tools exist |

## 7. Dependency management — 10

| Pts | Check |
| --- | --- |
| 4 | Minimal dependencies, each justified |
| 3 | Lockfile committed; versions current and supported |
| 3 | No known reachable vulnerabilities (link to the security engine's scan) |

## Score sheet

```text
Category                   Score   V/E/N/A   Notes
1 Architecture             __/15
2 Code quality             __/15
3 Performance              __/15
4 Responsiveness           __/15
5 Error handling           __/15
6 Testing                  __/15
7 Dependencies             __/10
TOTAL                      __/assessed (→ __/100)   Verified | Partly estimated | Estimated
Gate:                      PASS | FAIL (build/tests)
Evidence: commands run, devices/browsers, profiles taken.   Not checked: …
```
