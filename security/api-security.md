# API Security

ASVS 5.0: V4 API and Web Service, V2 Validation and Business Logic, V13 Configuration,
V16 Security Logging and Error Handling. OWASP Top 10:2025 A01, A02, A05, A10.

"API" includes REST/GraphQL routes, Next.js Route Handlers **and Server Actions**, Firebase
callable/HTTP functions, Supabase Edge Functions and RPCs, Convex public functions, and webhook
receivers. Each of these is reachable by anyone with an HTTP client, whatever the UI does.

## Every endpoint, in this order

```ts
export async function POST(req: Request) {
  const user = await requireUser(req);                 // 1. authenticate (401 if absent)
  const input = UpdateTask.parse(await req.json());    // 2. validate shape, types, sizes (400)
  const task = await db.task.findFirst({               // 3. authorize on the object (404)
    where: { id: input.id, project: { members: { some: { userId: user.id, role: { in: ['owner', 'editor'] } } } } },
  });
  if (!task) return Response.json({ error: 'Not found' }, { status: 404 });
  await rateLimit(`task:update:${user.id}`);           // 4. limit abuse (429)
  const updated = await db.task.update({               // 5. act with allowlisted fields only
    where: { id: task.id }, data: { title: input.title, done: input.done },
  });
  return Response.json(toPublicTask(updated));        // 6. return only public fields
}
```

(Shown with Prisma and Zod for concreteness; the order is what matters.)

## Validation and request handling

- Schema-validate every body, query and header you use (Zod, Valibot, Joi, Pydantic, Convex `v`
  validators). Reject unknown fields for writes.
- Cap sizes: JSON body (e.g. `express.json({ limit: '100kb' })`), arrays, strings, page sizes,
  upload sizes.
- Business-logic checks on the server: prices, totals, quantities, coupon use, state
  transitions (an order cannot go from `refunded` to `shipped`). Never trust a client-computed
  total.
- Idempotency keys for payment-like operations; handle concurrent requests (transactions,
  unique constraints) so a coupon cannot be redeemed twice in parallel.

## Rate limiting and abuse prevention

| Endpoint | Key by | Starting point (tune to the product) |
| --- | --- | --- |
| Login, OTP, password reset | account + IP | a handful per minute, then backoff |
| Sign-up, contact forms | IP / device | low per hour; add CAPTCHA or Turnstile on abuse |
| Expensive or paid calls (AI, SMS, email) | user | per-user quota and a global budget cap |
| General authenticated API | user | generous; protects against runaway clients |

Use the platform's limiter where available (API gateway, Cloudflare, Vercel WAF, Firebase App
Check + quotas, Supabase Auth rate limits); in-memory limiters do not work across serverless
instances — use Redis/Upstash or the database.

## API keys you issue

- Generate ≥128-bit random keys, show once, store only a hash, allow multiple keys per account,
  support rotation and revocation, scope them (read-only, per-project).
- Keys **you consume** (Stripe, OpenAI, Twilio) stay on the server: the client calls your
  endpoint, which calls the provider (`secrets-management.md`).

## Errors

- Clients get a stable shape (`{ error: "Not found" }`) and a correct status; no stack traces,
  SQL, file paths, or "user exists" hints.
- Catch at the boundary; unexpected exceptions return 500 and **fail closed** (A10:2025): an
  exception in an authorization helper must deny, never fall through to "allowed".
- Log the detail server-side with a request ID; return the ID to the user for support.

## CORS

- CORS is a browser read-permission mechanism, **not** authentication. It does not stop curl,
  scripts or servers.
- Same-origin apps need no CORS headers at all.
- Otherwise allowlist exact origins. Never reflect the request's `Origin` with
  `Access-Control-Allow-Credentials: true`; never allow `null` origin; avoid regexes like
  `/example\.com$/` that match `evilexample.com`.

## Webhooks

Verify the provider's signature over the **raw** body (Stripe `constructEvent`, GitHub
`X-Hub-Signature-256`) with a constant-time comparison, reject stale timestamps, and make
handlers idempotent.

## GraphQL extras

Authorize in resolvers (per field where needed), limit depth and complexity, disable
introspection in production if the schema is private, and batch-limit to stop enumeration.

## Secure endpoint design

- Use nouns + verbs that make authorization obvious (`/projects/:id/members`), not generic
  `/api/query?table=`.
- No endpoints that accept arbitrary SQL, filters as raw objects, or URLs to fetch (SSRF —
  `secure-coding.md`).
- Version and deprecate; remove unused endpoints — they keep their vulnerabilities.
- Document which actor may call each endpoint (OpenAPI `security`, or a table in the repo).
