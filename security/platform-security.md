# Platform-Specific Security

Use the framework's own mechanism first. Firebase has its own file (`firebase-security.md`).
APIs change; confirm names against current vendor documentation when implementing.

## Supabase

- **RLS on every table in an exposed schema** (`public` by default). A table without RLS is
  readable and writable with the public anon/publishable key. In audits run:
  `select schemaname, tablename, rowsecurity from pg_tables where schemaname = 'public';`
  and look for `false`. The dashboard's Security Advisor flags this too.
- RLS enabled with **no policy** = deny all (safe but broken); `using (true)` = public.
- Policies use `auth.uid()` (wrap as `(select auth.uid())` for performance) and `to
  authenticated`; updates need both `using` and `with check`.
- Authorization data: `app_metadata` (server-set) or membership tables — never
  `user_metadata`, which users can change.
- Service role / secret key: server only (Edge Functions, backend). Its presence in client code
  or a `NEXT_PUBLIC_`/`VITE_` variable is CRITICAL.
- Views run with the owner's privileges by default and can bypass RLS; on Postgres 15+ create
  them `with (security_invoker = true)`, or keep them out of exposed schemas.
- `security definer` functions in exposed schemas run with elevated rights: set
  `search_path`, check `auth.uid()` inside, revoke `execute` from `anon`/`public` where not
  needed.
- Storage: policies on `storage.objects` scoped by bucket and path (e.g. first folder equals
  `auth.uid()::text`); private buckets for user files with signed URLs.
- Auth settings: email confirmation on, CAPTCHA for sign-up/sign-in where abused, leaked-password
  protection if your plan offers it, redirect URL allowlist tight.

## Convex

- Every exported `query`, `mutation` and `action` is **public**. Use `internalQuery` /
  `internalMutation` / `internalAction` for anything only the server should call.
- Validate arguments on all public functions (`args: { id: v.id('tasks') }`); without
  validators any value can arrive.
- Authenticate and authorize inside each function:
  `const identity = await ctx.auth.getUserIdentity(); if (!identity) throw new Error('Unauthenticated');`
  then load the document and check ownership/membership before returning or patching it.
- Factor checks into helpers (or custom function wrappers) so no handler forgets them.
- Secrets in Convex environment variables, read in actions; never returned to clients.

## Node.js / Express

- `helmet()`, `express.json({ limit })`, `app.disable('x-powered-by')`, rate limiting
  (`express-rate-limit` with a shared store in multi-instance deployments).
- Auth middleware on routers by default; public routes opt out explicitly.
- Cookie sessions: `express-session` with a real store (not MemoryStore in production),
  `cookie: { secure: true, httpOnly: true, sameSite: 'lax' }`, plus CSRF protection.
- Central error handler that hides details in production; `process.on('unhandledRejection')`
  logs and exits cleanly rather than continuing in an unknown state.
- `child_process.execFile`/`spawn` with arrays; never `exec` with user input.
- Run as a non-root user; keep Node on a supported LTS release.

## React (any bundler)

- JSX escapes text. Risk comes from `dangerouslySetInnerHTML`, unvalidated `href`/`src`, and
  third-party HTML widgets.
- Everything in the bundle is public (env prefixes in `secrets-management.md`).
- Route guards are UX; the API authorizes.

## Next.js (App Router)

- **Server Actions are public HTTP endpoints.** Authenticate, validate (Zod) and authorize
  inside every action, even if only called from an admin page.
- Keep data access in a server-only data access layer (`import 'server-only'`) that checks the
  user; return DTOs, not whole records.
- Middleware is not a sufficient authorization layer on its own; check again where data is
  read. (CVE-2025-29927 allowed middleware bypass in unpatched versions — keep Next.js
  current.)
- Do not pass secrets or full DB objects as props to Client Components.
- Security headers / CSP via `next.config.js` `headers()` or middleware with nonces.
- Route Handlers: same rules as `api-security.md`.

## Vue / Nuxt

- `{{ }}` escapes; `v-html` with user data is XSS unless sanitized (DOMPurify).
- Nuxt: secrets in `runtimeConfig` (server), not `runtimeConfig.public`; server routes in
  `server/api` authorize every request.

## Standard HTML / CSS / JavaScript

- `textContent` not `innerHTML` for user data; build DOM with `createElement`.
- No secrets in the page; call your backend.
- CSP + other headers from the host config (`infrastructure-security.md`).
- Forms post to HTTPS endpoints; third-party scripts minimized and pinned (SRI).

## Progressive Web Apps

Everything in the web rows above, plus: service worker caching excludes authenticated and
personal responses (or clears them on logout), scope is narrow, push notification payloads carry
no sensitive data, and offline storage (IndexedDB) holds no tokens or sensitive records unless
the offline feature requires it.

## SwiftUI / UIKit (iOS, iPadOS, macOS)

| Need | Use |
| --- | --- |
| Tokens, passwords, keys | Keychain Services (`kSecClassGenericPassword`, `ThisDeviceOnly` accessibility), or a thin wrapper |
| Sign-in | Sign in with Apple (`SignInWithAppleButton`), passkeys (`ASAuthorizationPlatformPublicKeyCredentialProvider`), password AutoFill (`textContentType(.username/.password/.newPassword)`) |
| OAuth / third-party login | `ASWebAuthenticationSession` + PKCE |
| Files | Data Protection (`.completeFileProtection` write option / entitlement default) |
| Networking | `URLSession` with ATS on; no `NSAllowsArbitraryLoads` |
| Local biometric gate | `LAContext` — a UX gate on a Keychain item with `SecAccessControl` (`.biometryCurrentSet`), not a standalone check |
| Device integrity signal | App Attest (`DCAppAttestService`) verified on your server; Firebase App Check can use it |
| Crypto | CryptoKit |
| Privacy | `PrivacyInfo.xcprivacy`, purpose strings that explain the benefit, App Tracking Transparency if tracking |

Also: hide sensitive content in the app switcher snapshot (`scenePhase` → `.inactive` overlay),
`SecureField` for secrets, no secrets in `Info.plist` or bundled files, universal links over
custom schemes for sensitive actions, `WKWebView` only for trusted content.

## React Native / Expo

- Secure storage: `expo-secure-store` / `react-native-keychain`; not `AsyncStorage`.
- JS bundle is extractable; `EXPO_PUBLIC_*` and `app.config` `extra` are public.
- Deep links: validate parameters; `expo-auth-session` / AppAuth with PKCE for OAuth.
- Disable remote JS debugging and dev menus in release; keep Hermes/RN current.
- `WebView`: `originWhitelist` restricted, no `injectedJavaScript` with user data, no
  `onMessage` trust without origin checks.

## Flutter

- Secure storage: `flutter_secure_storage` (Keychain / Keystore-backed).
- `--dart-define` and assets are in the binary; no secrets there.
- `--obfuscate --split-debug-info` hinders reverse engineering but is not a security boundary.
- Android: `android:usesCleartextTraffic="false"` / network security config; iOS: ATS as above.
- Platform channels: validate data from the native side too.
- Use the platform's sign-in (`sign_in_with_apple`, provider SDKs) and system browser for OAuth.

## Android (native notes that affect RN / Flutter too)

Keystore-backed encryption for tokens, `android:allowBackup` reviewed for sensitive apps,
exported components (`android:exported`) minimized, Play Integrity verified server-side if used,
`FLAG_SECURE` on screens showing very sensitive data.
