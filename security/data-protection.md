# Data Protection and Privacy

ASVS 5.0: V11 Cryptography, V12 Secure Communication, V14 Data Protection, V16 Security Logging
and Error Handling. MASVS-STORAGE, MASVS-CRYPTO, MASVS-NETWORK, MASVS-PRIVACY. OWASP Top
10:2025 A04, A09.

## Classify, then decide

| Class | Examples | Default handling |
| --- | --- | --- |
| Public | Published posts, product catalog | Integrity matters; confidentiality does not |
| Internal | Feature flags, non-personal analytics | Not exposed to clients that do not need it |
| Personal | Name, email, profile photo, device IDs | Owner + needed staff only; minimized; deletable |
| Sensitive | Health, precise location, financial, biometrics, children's data, government IDs | Collect only with a clear purpose and consent; stricter access, retention and logging; consider professional/legal review |
| Secret | Passwords, tokens, API keys, private keys | Never displayed, logged, or sent to the client (`secrets-management.md`) |

The best protection is not collecting it. Ask whether each field is needed for the feature.

## In transit

- HTTPS everywhere, including internal calls, webhooks and image CDNs; HSTS on web
  (`infrastructure-security.md`).
- iOS: keep App Transport Security on; do not add `NSAllowsArbitraryLoads`. Android: cleartext
  disabled (default from API 28) via Network Security Config.
- Certificate pinning only when the risk justifies the operational cost (key rotation can brick
  old app versions); if used, pin to keys with backups.

## At rest

- Managed databases and object stores encrypt at rest by default; confirm, do not re-implement.
- Field-level encryption for sensitive fields only when a database compromise or overly broad
  staff access is a real threat; keys in a KMS, not next to the data.
- Use vetted libraries (platform crypto, libsodium, Web Crypto, CryptoKit) — never custom
  algorithms, ECB mode, static IVs, or `Math.random()` for anything security-related (use
  `crypto.randomUUID()`, `crypto.getRandomValues`, `SecRandomCopyBytes`).

## Secure local storage on devices

| Platform | Secrets / tokens | Sensitive files | Never for secrets |
| --- | --- | --- | --- |
| iOS / macOS | Keychain (`kSecAttrAccessibleWhenUnlockedThisDeviceOnly` or `AfterFirstUnlockThisDeviceOnly` for background use) | Data Protection `.complete` / `.completeUnlessOpen` | `UserDefaults`, plist files, Core Data without protection |
| Android | Android Keystore-backed storage | App-internal storage, encrypted with a Keystore key | `SharedPreferences` in plaintext, external storage |
| React Native | `expo-secure-store` or `react-native-keychain` | App sandbox | `AsyncStorage` (unencrypted) |
| Flutter | `flutter_secure_storage` | App documents dir with OS protection | `shared_preferences` |
| Web / PWA | Prefer HttpOnly cookies; provider SDK storage when unavoidable | IndexedDB only for non-sensitive offline data | `localStorage` for long-lived tokens |

Also: exclude sensitive screens from screenshots/app switcher snapshots where warranted
(blur on `scenePhase` change), disable keyboard caching on sensitive fields
(`.textContentType`/`autocorrectionDisabled`, `secureTextEntry`), clear the pasteboard if you
copied secrets, and do not cache sensitive API responses (`Cache-Control: no-store`).

## Logging

- Log security events: sign-in success/failure, MFA changes, password resets, permission
  denials, admin actions, rate-limit hits (A09:2025). Include who, what, when, from where,
  and a request ID.
- Never log: passwords, tokens, API keys, session IDs, full card numbers, health data, request
  bodies wholesale. Redact by field name in the logger.
- Alert on patterns (many failures, admin actions at odd times); logs nobody reads do not
  satisfy A09.
- Mobile: no sensitive data in `print`/`NSLog`/`Log.d` in release builds; crash reporters
  configured to scrub.

## Privacy

- Data minimization; purpose stated in plain language at the point of collection.
- Consent for analytics/tracking where required; on iOS, App Tracking Transparency for
  tracking across apps, and an accurate privacy manifest (`PrivacyInfo.xcprivacy`) and App
  Store privacy details; Google Play Data safety form.
- Users can export and delete their data; deletion removes it from backups on a schedule and
  from third parties you shared it with.
- Third-party SDKs (analytics, ads, crash reporting) receive only what they need; list them.
- Laws (GDPR, CCPA/CPRA, and others) depend on where users are; flag when they likely apply
  and recommend legal review. Do not claim compliance.

## Retention

Define how long each class is kept (e.g. logs 30–90 days, deleted accounts purged after a grace
period). Implement it as scheduled deletion (TTL policies in Firestore, `pg_cron` jobs, object
lifecycle rules), not as a promise.

## Designing for privacy (Apple Fluid Design)

Permission prompts are requested in context with a pre-prompt explaining the benefit; denied
states are designed and recoverable; privacy settings are findable; sensitive values can be
masked (balances, health metrics) with a reveal affordance.
