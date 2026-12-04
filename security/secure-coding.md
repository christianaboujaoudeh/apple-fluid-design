# Secure Coding — vulnerability classes, fixes, and how to spot them

ASVS 5.0: V1, V3 Web Frontend Security, V5 File Handling, V15 Secure Coding and Architecture.
OWASP Top 10:2025 A01, A02, A05, A08, A10. Each entry: what it is, the fix, what to grep for.

## SQL / NoSQL injection (A05)

Fix: bound parameters; ORMs without raw interpolation; type-cast NoSQL inputs; allowlist
identifiers (sort columns, table names).

```ts
// wrong
db.query(`SELECT * FROM users WHERE email = '${email}'`);
// right
db.query('SELECT id, name FROM users WHERE email = $1', [email]);
```

Grep: template literals or `+` inside `query(`, `raw(`, `$queryRawUnsafe`, `execute(f"`,
`.format(` near SQL, `{ $where`, `req.body` passed straight to `find(`.

## Cross-site scripting (A05, ASVS V1/V3)

Fix: framework escaping; no raw HTML sinks with user data; DOMPurify for rich text; scheme
check on URLs; a Content-Security-Policy as a second layer (`infrastructure-security.md`).

Grep: `dangerouslySetInnerHTML`, `v-html`, `innerHTML =`, `insertAdjacentHTML`,
`document.write`, `href={` with user data, `eval(`, `new Function(`, `setTimeout("`,
`bypassSecurityTrust` (Angular), Markdown renderers with `html: true`.

## Cross-site request forgery (A01)

Applies when the browser sends credentials automatically (cookies). Bearer tokens in an
`Authorization` header set by JS are not sent cross-site automatically.

Fix: `SameSite=Lax` or `Strict` session cookies **and** a CSRF defence for state-changing
requests — framework tokens (Django, Rails, Laravel, SvelteKit, Next.js Server Actions check
`Origin` against `Host`), or verify `Origin`/`Sec-Fetch-Site` headers on custom endpoints.
Never change state on `GET`.

Grep: cookie sessions + `app.post(` without CSRF middleware; `GET` handlers that write.

## Insecure direct object references (A01)

See `authorization.md`. Grep: `findById(req.params.id)`, `doc(db, 'orders', id)` read without
an ownership check on the server/rules, `where: { id }` with no user or tenant condition.

## Server-side request forgery (A01:2025 includes SSRF)

Any feature that fetches a user-supplied URL (link previews, webhooks you send, image import,
PDF rendering, "import from URL").

Fix: allowlist destinations where possible; otherwise resolve DNS and block private, loopback,
link-local and metadata ranges (`127.0.0.0/8`, `10/8`, `172.16/12`, `192.168/16`,
`169.254.169.254`, `::1`, `fc00::/7`) **after** resolution and on every redirect; only
`http(s)`; timeouts and size limits; run fetchers with no cloud credentials attached.

Grep: `fetch(req.body.url`, `axios.get(url` with user input, headless browsers rendering user
URLs, `file://`.

## Path traversal

Fix: generated file names; keep user input out of paths; if unavoidable:

```ts
const base = path.resolve('/srv/uploads');
const target = path.resolve(base, name);
if (!target.startsWith(base + path.sep)) throw new Error('bad path');
```

Grep: `path.join(` / `open(` / `sendFile(` / `readFile(` with request data, archive extraction
without entry-name checks (zip slip).

## Unsafe deserialization (A08)

Fix: data formats only (JSON with schema validation); never deserialize untrusted input into
objects with behaviour.

Grep: Python `pickle.loads`, `yaml.load` without `SafeLoader`, PHP `unserialize`, Java
`ObjectInputStream`, Node `node-serialize`, `vm.runIn*` with user data; also prototype
pollution — deep-merging user JSON into objects (`__proto__`, `constructor`).

## Insecure file uploads

See `input-validation.md`. Grep: `multer()` without `limits`, stored under `public/`, original
file name used as the storage key, SVG/HTML allowed for avatars.

## Command injection (A05)

Fix: avoid shells; `execFile('convert', [in, out])`; validate arguments; never pass user input
to `exec`, `system`, `subprocess(..., shell=True)`, `Runtime.exec` with a single string.

## Open redirects

Fix: only relative paths starting with a single `/` (reject `//evil.com` and `/\evil.com`), or
an allowlist. Grep: `redirect(req.query`, `res.redirect(next)`, `window.location = params.get(`.

## Security misconfiguration (A02)

Debug mode in production (`DEBUG=True`, Express default error handler with stacks), default
credentials, open admin panels, directory listing, permissive CORS, missing headers, sample
apps and test routes deployed, verbose GraphQL errors, public buckets. See
`infrastructure-security.md` and `deployment-security.md`.

## Mishandling exceptional conditions (A10)

Fix: errors fail closed; `try/catch` around authorization never defaults to allow; resources
are released; partial writes are rolled back (transactions); timeouts on every outbound call;
the app shows a designed error state, not a blank screen or a stack trace.

```ts
// wrong: an exception in the lookup grants access
let allowed = true; try { allowed = await canEdit(user, doc); } catch {}
// right
let allowed = false; try { allowed = await canEdit(user, doc); } catch (e) { log(e); }
```

## Dependency vulnerabilities (A03)

See `dependency-security.md`.

## Client-side specifics

- Do not put business rules that matter (prices, permissions, feature flags that gate paid
  features) only in the client.
- `postMessage`: check `event.origin`; specify `targetOrigin`.
- Third-party scripts run with your origin's power; load few, pin with SRI where possible,
  and restrict with CSP.
