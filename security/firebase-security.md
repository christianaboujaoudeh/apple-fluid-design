# Firebase Security

Firebase apps let clients talk to Firestore, Realtime Database and Storage directly, so
**Security Rules are the server-side authorization layer**. Most serious Firebase findings are
rules that are open, or rules that check sign-in but not ownership. Verify API names against
current Firebase documentation when implementing; the SDKs evolve.

## Inspection order (audit and before launch)

| # | Inspect | Where | Red flags |
| --- | --- | --- | --- |
| 1 | Firestore rules | `firestore.rules`, `firebase.json`; the console's deployed rules if accessible | `allow read, write: if true;` · `if request.auth != null;` on shared or per-user data · test-mode `request.time < timestamp.date(…)` · recursive wildcard `{document=**}` granting broad access · no field validation on writes |
| 2 | Authentication config | Console → Authentication; client sign-in code | Anonymous auth treated as a real user for sensitive data · email enumeration protection off · unused providers enabled · unauthorized domains list includes dev hosts in production |
| 3 | Storage rules | `storage.rules` | `allow read, write: if true` or `if request.auth != null` on all paths · no size/content-type limits · paths not scoped by `request.auth.uid` |
| 4 | Cloud Functions permissions | `functions/` | `onCall`/`onRequest` without checking `request.auth` / verifying ID tokens · admin actions callable by any signed-in user · `cors: true` with cookie auth · secrets in source or `.env` committed · functions invoker set to allow unauthenticated where not intended |
| 5 | User data isolation | Rules + data model | User docs readable by other users · queries that list all users · per-user data in shared collections without an owner check |
| 6 | Admin privileges | Rules + functions | Role read from a user-writable field (`users/{uid}.role`) · no custom claims · Admin SDK used from client-reachable code paths without a permission check |
| 7 | Public database access | Realtime Database rules (`database.rules.json`) | `".read": true` / `".write": true` at root · `"auth != null"` at root |
| 8 | Client-side configuration | Web `firebaseConfig`, `GoogleService-Info.plist`, `google-services.json` | **Not a finding by itself** — these are public identifiers. Check the API key restrictions in Google Cloud console and that App Check is considered |
| 9 | Sensitive information exposure | Rules, functions, client bundle | Service-account JSON in repo or client · secrets in `NEXT_PUBLIC_*`/`VITE_*` · PII stored in documents readable by others · verbose function errors |
| 10 | Production vs development | `.firebaserc`, env files, console | One project used for dev and prod · emulator connection code active in production builds · test-mode rules deployed to the prod project |

## Correct-by-default Firestore rules

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isOwner(uid) { return signedIn() && request.auth.uid == uid; }
    function isAdmin() { return signedIn() && request.auth.token.admin == true; }   // custom claim

    // Private profile: owner only; role/plan fields are server-controlled
    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow create: if isOwner(uid)
        && request.resource.data.keys().hasOnly(['displayName', 'photoURL', 'createdAt'])
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() <= 50;
      allow update: if isOwner(uid)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['displayName', 'photoURL']);
      allow delete: if false;   // via a Cloud Function that also cleans up
    }

    // Team data: membership stored in a doc users cannot write themselves
    match /teams/{teamId} {
      function member() { return signedIn() && exists(/databases/$(database)/documents/teams/$(teamId)/members/$(request.auth.uid)); }
      function role() { return get(/databases/$(database)/documents/teams/$(teamId)/members/$(request.auth.uid)).data.role; }

      allow read: if member();
      allow update: if member() && role() in ['owner', 'admin'];
      match /members/{memberId} {
        allow read: if member();
        allow write: if false;   // invitations and role changes go through a Cloud Function
      }
      match /tasks/{taskId} {
        allow read: if member();
        allow create, update: if member() && role() in ['owner', 'admin', 'editor']
          && request.resource.data.teamId == teamId;
        allow delete: if member() && role() in ['owner', 'admin'];
      }
    }

    // Everything else is denied by default (no catch-all match).
  }
}
```

Notes:
- Rules are **not filters**: a client query must include constraints (e.g.
  `where('ownerId', '==', uid)`) that make every possible result readable, or it is rejected.
- `get()`/`exists()` calls count toward per-request limits and billing; keep membership lookups
  direct.
- Validate types and sizes on writes; rules are the only server-side validation for direct
  client writes.
- Custom claims are set with the Admin SDK (`getAuth().setCustomUserClaims(uid, { admin: true })`)
  from trusted code; the user's ID token picks them up after refresh.

## Storage rules

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/avatar/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches('image/(png|jpeg|webp)');
    }
  }
}
```

Content type is client-declared; re-encode or validate images in a function if they are shown
to other users.

## Cloud Functions

```ts
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();
const paymentsKey = defineSecret('PAYMENTS_API_KEY');

export const removeMember = onCall({ secrets: [paymentsKey], enforceAppCheck: true }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in required');
  const { teamId, memberId } = request.data ?? {};
  if (typeof teamId !== 'string' || typeof memberId !== 'string') throw new HttpsError('invalid-argument', 'Bad input');
  const me = await db.doc(`teams/${teamId}/members/${request.auth.uid}`).get();
  if (!me.exists || !['owner', 'admin'].includes(me.get('role'))) throw new HttpsError('permission-denied', 'Not allowed');
  await db.doc(`teams/${teamId}/members/${memberId}`).delete();   // Admin SDK bypasses rules — hence the check above
});
```

- The Admin SDK bypasses rules: every function that uses it must authorize the caller itself.
- `onRequest` HTTP functions: verify the ID token (`getAuth().verifyIdToken`) from the
  `Authorization` header; do not trust a `uid` in the body.
- Secrets via `defineSecret` (Secret Manager), not hard-coded or plain `.env` committed.
- Firestore-triggered functions validate data written by clients before acting on it.
- `enforceAppCheck` reduces abuse from non-genuine clients; it is not authorization.

## App Check

Turn on App Check (App Attest / DeviceCheck on Apple platforms, Play Integrity on Android,
reCAPTCHA Enterprise on web) for Firestore, Storage, Functions and other supported services
after monitoring metrics in the console. It raises the cost of scripted abuse; rules still do
the authorization.

## Testing

Write rules unit tests on the emulator (`security-testing.md`) for each sentence in the
Security Plan. Run them in CI. Deploy rules with code.

## Report wording

- Open rules on user data → CRITICAL, A01:2025 Broken Access Control. Evidence: the rule text
  and line. Confirm with an emulator test if possible.
- `if request.auth != null` on per-user data → HIGH (any account can read every user's data;
  anyone can create an account).
- Firebase `apiKey` in client code → INFORMATIONAL (expected), with the recommendation to
  restrict the key and enable App Check.
