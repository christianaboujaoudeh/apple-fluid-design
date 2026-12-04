# Security Testing

Used in Phase 8 (Testing) and in `workflows/security-audit.md`. MASTG is the reference for
mobile test procedures; ASVS chapters double as a web test checklist.

## What to test, in priority order

1. **Authorization** — for every rule in the Security Plan: allowed case + denied cases (other
   user, other tenant, lower role, signed out). This catches most real-world critical issues.
2. **Authentication flows** — login failure messages, reset token single-use and expiry,
   session invalidation on logout and password change, rate limits.
3. **Input handling** — injection payloads reach parameterized sinks; uploads are size/type
   limited; redirects are constrained.
4. **Secrets and configuration** — no secrets in bundle/repo; production flags; headers.
5. **Dependencies** — scanner results triaged.

## Tests that prove controls (write them, run them)

**Firestore / Storage rules** (emulator + `@firebase/rules-unit-testing`):

```ts
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-rules-test',
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
});
const alice = env.authenticatedContext('alice').firestore();
const bob = env.authenticatedContext('bob').firestore();
const anon = env.unauthenticatedContext().firestore();

await assertSucceeds(setDoc(doc(alice, 'users/alice'), { name: 'Alice' }));
await assertFails(getDoc(doc(bob, 'users/alice')));              // other user
await assertFails(getDoc(doc(anon, 'users/alice')));             // signed out
await assertFails(setDoc(doc(alice, 'users/alice'), { name: 'A', role: 'admin' })); // escalation
```

Run with `firebase emulators:exec --only firestore "npm test"`. A `demo-` project ID keeps the
emulator from touching a real project.

**Supabase RLS** (SQL, e.g. pgTAP or plain assertions in a transaction):

```sql
begin;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
set local role authenticated;
select count(*) from public.notes where user_id = '00000000-0000-0000-0000-00000000000a'; -- expect 0
rollback;
```

**API authorization** (integration tests): create users A and B, create a resource as A,
request it as B → expect 404/403; request admin endpoints as a normal user → 403; send
`role: "admin"` in an update body → ignored or 400.

## Safe automated checks during an audit

| Check | Command (if installed) | Safe to run without asking? |
| --- | --- | --- |
| Dependency advisories | `npm audit --json`, `osv-scanner`, `pip-audit` | Yes (reads lockfiles, queries public advisory DBs) |
| Secrets in tree/history | `gitleaks detect --no-banner` | Yes (local) |
| Static analysis | `semgrep --config p/owasp-top-ten` / `p/javascript` | Yes (local; first run downloads rules) |
| Rules tests | emulator test suite | Yes (local emulator) |
| Headers of a deployed URL | `curl -sI <url>` | Ask — contacts a live system |
| DAST (OWASP ZAP baseline) | `zap-baseline.py -t <url>` | Ask; only against systems the user owns, preferably staging |

Record every check as **Passed / Failed / Not run (reason)**. Not run is never reported as
passed.

## Mobile (MASVS / MASTG)

Map tests to MASVS groups: STORAGE (inspect app container for secrets/PII after use), CRYPTO,
AUTH (server-side session checks), NETWORK (ATS / cleartext, TLS), PLATFORM (deep links, web
views, IPC, pasteboard, screenshots), CODE (dependencies, input), RESILIENCE (only when the
threat model calls for anti-tampering), PRIVACY (data minimization, permissions, transparency).
Use the MASTG test descriptions for procedures; state which tests were actually performed on a
device or simulator.

## What tests cannot tell you

Passing tests show those cases behave as expected. They do not show the absence of other
vulnerabilities, that deployed configuration matches the repo, or that third-party services
are configured safely. Say so in the report.
