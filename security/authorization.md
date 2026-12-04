# Authorization

ASVS 5.0: V8 Authorization. OWASP Top 10:2025 A01 Broken Access Control (the most common
serious finding in real apps). MASVS-AUTH for mobile.

## The rule

**Every request that reads or changes data is authorized on the server or in the database, using
the authenticated identity, for that specific object.** Hidden buttons, disabled menu items,
client-side route guards and "the UI never sends that ID" are not controls.

## Model

- **Ownership** — the default for consumer apps: a record has `ownerId`; only that user may
  read/write it.
- **RBAC** — roles (`viewer`, `editor`, `admin`) map to permissions; check the **permission**
  (`project.delete`) in code, not the role name, so roles can change.
- **Membership / tenancy** — records carry `orgId` / `tenantId`; the user's membership and role
  in that org are looked up server-side on every request.
- **ABAC** — add conditions (status, time, plan) only where the product needs them.

Where roles live:

| Stack | Store roles in | Never in |
| --- | --- | --- |
| Firebase | Custom claims set by the Admin SDK, or a `roles` doc users cannot write | A field on the user's own profile doc that rules let them update |
| Supabase | `auth.users.raw_app_meta_data` (`app_metadata`) or a `memberships` table with RLS | `user_metadata` — the user can edit it |
| Own backend | A table read on each request, or signed session data | Request body, query string, a cookie you do not sign |

## Checks per request

```text
1. Who is calling?            verified session/token → userId (reject if absent)
2. What are they acting on?    load the object (or its parent) by ID
3. May they?                  object.ownerId == userId  OR  membership(userId, object.orgId).can(permission)
4. Only then act               and return only fields this caller may see
```

Never take the tenant or owner from the request (`?orgId=`, a body field) as the filter: derive it
from the caller's memberships. A missing value can silently mean "no filter" — Prisma treats
`where: { orgId: undefined }` as unfiltered and returns every tenant's rows.

Do step 3 in the same query where possible (`WHERE id = $1 AND owner_id = $2`) so a missing
check fails closed and there is no time-of-check/time-of-use gap.

## IDOR — insecure direct object references

Changing `/api/invoices/1042` to `/1043` must return 404 (preferred, does not confirm existence)
or 403. Random UUIDs make guessing harder but are **not** authorization. Check every route
parameter, body field and GraphQL argument that names an object, including nested ones
(`/projects/:pid/tasks/:tid` must check that `tid` belongs to `pid` **and** the user may access
`pid`).

## Mass assignment and privilege escalation

- Never `update(req.body)` or spread client JSON into a write. Allowlist fields per role.
- Fields like `role`, `isAdmin`, `plan`, `credits`, `ownerId`, `orgId`, `verified` are
  server-controlled. In Firestore rules use `request.resource.data.diff(resource.data)
  .affectedKeys().hasOnly([...])`; in Postgres, column privileges or a trigger, or a
  `WITH CHECK` that pins them.
- Admin APIs live behind a separate check (and ideally separate routes/functions), not a flag
  on a shared endpoint.
- Invitations: the invite grants a specific role in a specific org, is single-use, and expires.
  An invitee cannot choose their own role.

## Multi-tenant apps

- Every tenant-owned row/document carries `tenantId`; every query filters by the caller's tenant
  **on the server**. Prefer enforcement in the database (RLS policy, rules) so a forgotten
  `WHERE` cannot leak.
- Unique constraints, caches, search indexes, file paths, background jobs and analytics exports
  are tenant-scoped too.
- Test with two tenants: everything tenant A can do must fail against tenant B's IDs.

## Admin privileges

- Few admins, MFA required, step-up for destructive actions, every admin action audit-logged.
- Admin SDKs / service roles (Firebase Admin, Supabase service role, Convex internal
  functions) bypass the user rules: they run only on the server, and the server code checks
  the caller's permission before using them.
- No "god mode" query parameter, debug header or hidden admin route in production.

## Frontend's job

Hide what the user cannot do (good UX), handle 403/404 gracefully with designed empty/error
states, and never assume the hide is the protection.

## Tests to write (see `security-testing.md`)

For each authorization sentence in the Security Plan: one allowed case and at least one denied
case (other user, other tenant, lower role, unauthenticated). Firestore: rules unit tests on the
emulator. Supabase: SQL tests that `set role authenticated` with a different `request.jwt.claims`.
Backend: integration tests calling the endpoint as user B with user A's IDs.
