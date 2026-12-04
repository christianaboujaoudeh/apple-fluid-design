# Database Security

ASVS 5.0: V8 Authorization, V14 Data Protection, V1 Encoding and Sanitization (queries).
OWASP Top 10:2025 A01, A05. Firebase specifics are in `firebase-security.md`; Supabase and Convex
specifics are in `platform-security.md`.

## First question: can the client talk to the database directly?

| Architecture | Where authorization must live |
| --- | --- |
| Client → your API → database (Express, Next.js server, Django) | In the API, plus least-privilege DB credentials |
| Client → Firestore / Realtime Database / Supabase PostgREST directly | **In the database rules / RLS policies.** They are the only server-side check. |
| Client → Convex functions | In each public query/mutation (`ctx.auth`), plus argument validators |

If the client connects directly and the rules are open, anyone with the public config can read
and write everything. This is the single most common CRITICAL finding in Firebase and Supabase
apps.

## Access policies — patterns

**Firestore** (owner-only document, with field allowlist):

```js
match /users/{uid} {
  allow read: if request.auth != null && request.auth.uid == uid;
  allow create: if request.auth != null && request.auth.uid == uid
                && request.resource.data.keys().hasOnly(['name', 'avatarUrl', 'createdAt']);
  allow update: if request.auth != null && request.auth.uid == uid
                && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name', 'avatarUrl']);
  allow delete: if false;
}
```

**Postgres / Supabase RLS** (owner-only rows):

```sql
alter table public.notes enable row level security;

create policy "owner reads" on public.notes for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "owner writes" on public.notes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "owner updates" on public.notes for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```

`using` filters which existing rows are visible/changeable; `with check` validates the new row.
Updates need both, or users can move a row to another owner.

## Checklist

- [ ] Every collection/table reachable from the client has an explicit policy; anything without
      one is denied (Firestore default deny; Supabase: RLS **enabled** on every table in an
      exposed schema).
- [ ] No rule of the form `if true`, `if request.auth != null` alone on shared data, or
      `using (true)` on user data.
- [ ] Test-mode rules (`request.time < timestamp.date(...)`) are gone.
- [ ] Ownership comes from the auth identity, not from a field the client sends unchecked.
- [ ] Server-controlled fields (role, plan, balance, ownerId) cannot be written by clients.
- [ ] Listing queries are constrained too: rules are not filters — Firestore rejects a query that
      *could* return documents the user cannot read; RLS silently filters rows.
- [ ] Sensitive fields that the owner may not see (internal notes, fraud scores) live in a
      separate collection/table with its own policy; you cannot hide a single field from a reader
      of a Firestore document.
- [ ] Views, functions and RPCs do not bypass the policies (see Supabase notes in
      `platform-security.md`).
- [ ] Indexes and pagination limits prevent unbounded reads (cost and DoS).

## Query security (servers)

- Parameterized queries or an ORM's bound parameters, always. No string concatenation, template
  literals or f-strings with user input in SQL, including `ORDER BY` and column names —
  allowlist those.
- ORM escape hatches (`$queryRawUnsafe`, `sequelize.literal`, `knex.raw` with interpolation,
  Django `extra()`/`raw()` with `%` formatting) get the same scrutiny.
- NoSQL: do not pass request objects straight into queries (`{ email: req.body.email }` lets
  `{"$ne": null}` through in MongoDB). Cast to expected types first.

## Administrative access

- Application connects with a role that has only the privileges it needs — not the
  database owner / `postgres` superuser.
- Admin consoles (Firebase console, Supabase dashboard, cloud SQL) are protected by MFA and
  limited to the people who need them.
- Direct database ports are not exposed to the internet; use the provider's pooler or a private
  network.
- Backups are encrypted, access-controlled, and restores are tested.

## Sensitive data exposure

- Select only the columns the screen needs; never return password hashes, tokens, internal
  flags or other users' emails in API responses.
- Encryption at rest is usually on by default at the provider; field-level encryption only for
  data that warrants it (`data-protection.md`).
