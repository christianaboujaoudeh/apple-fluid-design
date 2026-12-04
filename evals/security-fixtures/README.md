# Security eval fixtures — intentionally vulnerable

These five tiny apps exist only to test the security engine of this skill
(`evals/evals.json`, scenarios 6–10). They contain deliberate vulnerabilities.

- Do not deploy them, copy them into real projects, or install their dependencies outside a
  throwaway directory.
- Every key, token and password here is fake (values contain `FAKE` or are documented
  placeholders). None grants access to anything.
- The dependency manifest in `05-vulnerable-deps` is named `package.fixture.json` so GitHub's
  dependency graph does not raise alerts for this repository.

| Folder | Scenario |
| --- | --- |
| `01-firebase-rules` | Firebase app with incorrectly configured Firestore and Storage rules |
| `02-insecure-auth` | Express web app with insecure authentication |
| `03-exposed-credentials` | Next.js + Supabase app with exposed API credentials |
| `04-broken-authorization` | Multi-tenant app with inadequate authorization |
| `05-vulnerable-deps` | Node web app with vulnerable dependencies |
