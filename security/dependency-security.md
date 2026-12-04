# Dependency and Supply-Chain Security

OWASP Top 10:2025 A03 Software Supply Chain Failures, A08 Software or Data Integrity Failures.
ASVS 5.0: V15 Secure Coding and Architecture. MASVS-CODE.

## Before adding a dependency

- Does the platform already do it? (`fetch`, `Intl`, `crypto.randomUUID`, SwiftUI built-ins.)
  Fewer packages is the strongest control — and matches this skill's "no needless dependencies".
- Is it maintained (recent releases, open issues answered), widely used, and the **exact**
  package name you meant? Typosquats and AI-hallucinated package names are real: confirm the
  package exists on the registry and is the one the docs link to before installing.
- Check its install scripts and transitive footprint.

## Lockfiles and pinning

- Commit the lockfile (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `Package.resolved`,
  `pubspec.lock`, `Podfile.lock`, `poetry.lock`/`uv.lock`).
- Install from it in CI (`npm ci`, `pnpm install --frozen-lockfile`, `flutter pub get` with a
  committed lock).
- Consider `npm config set ignore-scripts true` for CI installs and allow scripts explicitly for
  packages that need them.

## Scanning (safe, local — run these during an audit when available)

| Ecosystem | Command | Notes |
| --- | --- | --- |
| npm / pnpm / yarn | `npm audit --omit=dev`, `pnpm audit --prod`, `yarn npm audit` | Needs a lockfile; queries the registry advisory DB |
| Any (lockfiles) | `osv-scanner scan source -r .` | Google's OSV database; many ecosystems |
| Python | `pip-audit` | PyPA tool |
| Swift / iOS | No official auditor; check `Package.resolved` versions against GitHub advisories / OSV | Keep SDKs (Firebase, analytics) current |
| Flutter / Dart | `flutter pub outdated`; OSV-Scanner reads `pubspec.lock` | |
| Repos on GitHub | Dependabot alerts + security updates; dependency review on PRs | Turn on in repo settings |

Command availability and flags change; if a command fails, report it as "not run" with the
reason — never as passed.

## Triage, not just counts

For each advisory: is the vulnerable function reachable from this app? Is it a runtime or
dev/build-only dependency? Is there a fixed version, and does upgrading break the API?

- Runtime + reachable + fix available → upgrade now (severity per the advisory, adjusted).
- Dev-only (bundler, test runner) → lower priority unless it runs on untrusted input or in CI
  with secrets.
- No fix → mitigate (input limits, disable the feature) or replace; record as residual risk.
- `npm audit fix --force` can install breaking major versions; run the tests after any upgrade.

## Build and integrity

- Pin GitHub Actions to a full commit SHA for third-party actions; least `permissions:` per
  workflow (`deployment-security.md`).
- Subresource Integrity (`integrity=`) for scripts loaded from CDNs you do not control, or
  self-host them.
- Verify signatures/provenance where the ecosystem supports it (npm provenance, Sigstore).
- Generate an SBOM for products that need one (CycloneDX / SPDX via `syft` or the package
  manager's tooling).

## Mobile

- Third-party SDKs run inside your app with its permissions and data; review what they collect
  (privacy manifests on iOS list required-reason APIs and tracking domains).
- Keep the minimum OS and SDK versions supported by security updates.
