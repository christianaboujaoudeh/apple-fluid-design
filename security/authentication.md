# Authentication

ASVS 5.0: V6 Authentication, V7 Session Management, V9 Self-contained Tokens, V10 OAuth and
OIDC. MASVS-AUTH for mobile. OWASP Top 10:2025 A07.

## Pick the method before writing code

1. **Use a managed identity provider** when the stack has one (Firebase Authentication,
   Supabase Auth, Clerk, Auth0, Sign in with Apple, Cognito). Hand-rolled auth is the most
   common source of CRITICAL findings in small apps.
2. **Prefer passkeys** (WebAuthn / `ASAuthorizationPlatformPublicKeyCredentialProvider` on Apple
   platforms) where the provider supports them; they remove phishing and password reuse.
3. Email + password is acceptable with the controls below. Magic links / one-time codes are fine
   when links are single-use, short-lived and bound to the requesting session where possible.
4. OAuth on mobile: system browser session (`ASWebAuthenticationSession`, Android Custom Tabs)
   with PKCE. Never an embedded web view that can read the user's credentials.

## Registration and login

- Same response and similar timing for "unknown email" and "wrong password", on login and on
  password reset, to limit account enumeration. (Sign-up may have to reveal "email in use";
  prefer sending an email instead of saying so on screen.)
- Rate-limit by account **and** by IP / device; add progressive delays or CAPTCHA after repeated
  failures rather than hard lockouts that let attackers lock users out.
- Verify email before granting anything that depends on owning it (team invites, billing).
- Passwords (NIST SP 800-63B guidance — check the current revision for exact minimums): allow
  long passphrases (at least 64 characters), no composition rules, no forced periodic changes,
  check against known-breached passwords, minimum length of at least 8 and longer when the
  password is the only factor. Allow paste and password managers (`autocomplete="current-password"`
  / `"new-password"`, `textContentType` on iOS).

## Password storage (only if you are not using a managed provider)

Use a slow, salted, memory-hard hash from a maintained library. Parameters from the OWASP
Password Storage Cheat Sheet (re-check when implementing):

| Algorithm | Minimum parameters |
| --- | --- |
| Argon2id (preferred) | 19 MiB memory, 2 iterations, parallelism 1 |
| scrypt | N = 2^17, r = 8, p = 1 |
| bcrypt (legacy) | cost ≥ 10; input is truncated at 72 bytes |
| PBKDF2 (FIPS needs) | HMAC-SHA-256, 600,000 iterations |

Never: MD5, SHA-1/SHA-256 alone, unsalted hashes, reversible encryption of passwords,
comparing hashes with `==` instead of the library's verify function.

## MFA

- Offer TOTP or passkeys as a second factor; SMS only as a fallback.
- Require recent re-authentication (step-up) for: changing email, password, MFA, payout
  details, deleting the account, exporting data, admin actions.
- Recovery codes: generated once, shown once, stored hashed, single use.

## Password recovery

- Reset token: random ≥128 bits, single use, expires in ≤ 1 hour, stored hashed, invalidated
  when used or when the password changes.
- The reset link uses a configured base URL, never the request's `Host` header.
- After a reset: invalidate all other sessions and refresh tokens, notify the user by email.

## Sessions and tokens

**Web apps with a server:** prefer server-side sessions in cookies.

```http
Set-Cookie: __Host-session=<random>; Path=/; Secure; HttpOnly; SameSite=Lax
```

- Regenerate the session ID at login and privilege change.
- Idle and absolute timeouts proportional to risk (e.g. banking minutes, consumer days–weeks).
- `SameSite=Lax` plus CSRF tokens (or framework protection) for state-changing requests
  (`secure-coding.md`).

**Tokens (JWT / OIDC):**

- Verify signature with an algorithm **allowlist** (never accept `none`, never let the token
  choose), and check `exp`, `nbf`, `iss`, `aud`.
- Short-lived access tokens; refresh tokens rotated on use and revocable server-side.
- Do not put secrets or authorization-critical data the client can change into tokens you do
  not sign.
- Browser storage: `localStorage` is readable by any XSS. Prefer HttpOnly cookies via a backend
  (BFF pattern). If a provider SDK stores tokens in the browser (Firebase, Supabase), accept it
  and invest in XSS prevention and CSP.
- Mobile: Keychain (iOS) / Keystore-backed storage (Android) — see `data-protection.md`.

## Account protection

- Notify on new-device sign-in, password/email/MFA changes.
- Show active sessions with "sign out" per device for apps with sensitive data.
- Rate-limit and monitor credential stuffing patterns; consider the provider's built-in
  protections (Firebase: email enumeration protection, App Check; Supabase: CAPTCHA, rate limits).

## Secure logout

- Server: destroy the session / revoke the refresh token (Firebase Admin
  `revokeRefreshTokens(uid)`; Supabase `signOut({ scope: 'global' })` when signing out
  everywhere).
- Client: clear tokens, cached user data and sensitive in-memory state; on mobile clear
  Keychain/Keystore items that belong to the session.
- "Sign out everywhere" after password reset or when the user asks.

## Design notes (this is still an Apple Fluid Design app)

Sign-in is a designed screen: system autofill and passkey sheets, Sign in with Apple button per
Apple's guidelines when other social logins are offered on iOS, clear error copy that does not
leak account existence, accessible error announcements, and a non-hostile lockout state.

## Red flags to grep for

`md5(`, `sha1(`, `createHash('sha256').update(password`, `jwt.decode(` used for auth decisions,
`algorithms: ['none']`, `verify: false`, `localStorage.setItem('token'`, reset tokens built from
`Date.now()` or `Math.random()`, `req.headers.host` in email links.
