# Deployment and CI/CD Security

OWASP Top 10:2025 A02, A03, A08. ASVS 5.0: V13 Configuration, V15 Secure Coding and
Architecture.

## Deployment permissions

- Production deploys come from CI on a protected branch, not from laptops.
- Branch protection on `main`: required reviews (for teams), required status checks, no force
  pushes.
- Few people with production access; MFA on GitHub, the host, the cloud console, the app stores
  and the domain registrar.
- Separate credentials per environment; preview deployments never receive production secrets
  or production database access.

## CI/CD (GitHub Actions examples; same ideas elsewhere)

```yaml
permissions:
  contents: read            # default to read-only; grant more per job only where needed

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<full-commit-sha>   # pin third-party actions to a SHA
      - run: npm ci
      - run: npm test
      - run: npm audit --omit=dev --audit-level=high
```

- `pull_request_target` and `workflow_run` run with secrets on code from forks — never check out
  and run PR code in them.
- Do not interpolate untrusted values (`${{ github.event.pull_request.title }}`) directly into
  `run:` scripts; pass through `env:` and quote.
- Use OIDC (`id-token: write`) to get short-lived cloud credentials instead of storing
  long-lived keys.
- Secrets are masked in logs but can still leak through files, artifacts and `set -x`; do not
  print them.
- Self-hosted runners for public repos are dangerous (fork PRs run on your machine).

## Automated checks to add

| Check | Tool examples | Gate |
| --- | --- | --- |
| Dependency advisories | `npm audit`, OSV-Scanner, Dependabot | Fail on high/critical runtime advisories |
| Secrets | gitleaks in CI, GitHub push protection | Fail on any finding |
| Static analysis | CodeQL, Semgrep (OWASP rulesets), ESLint security plugins | Review; fail on high-confidence findings |
| Rules / policy tests | Firebase emulator rules tests, Supabase SQL tests | Fail on any failure |
| Headers on preview deploys | `curl -sI` check or a test | Warn |

## Build security

- Reproducible installs from lockfiles; no `curl | sh` of unpinned scripts.
- Build artifacts do not include `.env`, `.git`, test fixtures with secrets, or source maps
  served publicly.
- Mobile: release builds with debugging disabled (`android:debuggable` false;
  no `get-task-allow` in iOS distribution), logging stripped, signing keys stored securely
  (Play App Signing; Apple certificates in the keychain / CI secret store), not in the repo.

## Releases and rollback

- Database migrations reviewed for policy changes (a migration that disables RLS or opens a
  rule is a security change).
- Deploy rules and code together (`firebase deploy --only firestore:rules,functions`); rules in
  the repo must match deployed rules — audit the deployed version too when possible.
- Keep the ability to roll back fast; know how to revoke a compromised key in minutes.
