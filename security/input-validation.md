# Input Validation and Output Encoding

ASVS 5.0: V1 Encoding and Sanitization, V2 Validation and Business Logic, V5 File Handling.
OWASP Top 10:2025 A05 Injection.

Two different jobs; do both:

- **Validate at the boundary** — turn untrusted input into typed, bounded values, or reject it.
- **Encode at the sink** — when a value goes into HTML, SQL, a shell, a URL, a file path or a
  log line, use the API that keeps data separate from code for that context.

Validation alone never prevents injection (a valid name can still be `O'Brien` or
`<img onerror>`); encoding alone does not enforce business rules.

## What counts as input

Request bodies, query strings, route params, headers (including `Host`, `X-Forwarded-*`,
`Referer`), cookies, file names and contents, webhook payloads, deep links and universal links,
QR codes, clipboard, data read back from your own database that a user originally wrote, and
responses from third-party APIs and LLMs.

## Validation rules

- Allowlist over denylist: expected type, length, range, format, enum.
- Validate on the **server**; client-side validation is UX (and should exist for good forms).
- Parse once into a typed object and pass that object on (Zod `parse`, Pydantic model,
  Swift `Codable` with checks, Dart `fromJson` with checks).
- Canonicalize before checking (Unicode normalization for usernames, resolved paths for files,
  parsed URLs for links).
- Reject, do not "clean", where you can. Sanitizing HTML is the exception (below).

```ts
const Profile = z.object({
  displayName: z.string().trim().min(1).max(50),
  website: z.string().url().max(200).refine(u => ['http:', 'https:'].includes(new URL(u).protocol)).optional(),
  bio: z.string().max(500).optional(),
}).strict();
```

## Context-specific sinks

| Sink | Safe API | Unsafe pattern |
| --- | --- | --- |
| HTML text | Framework escaping (`{value}` in React/JSX, `{{ }}` in Vue, SwiftUI `Text`) | `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `document.write` |
| Rich HTML from users | DOMPurify (or a Markdown renderer with HTML disabled) + CSP | Regex "sanitizers" |
| URLs in `href`/`src` | Parse and allow only `https:` (and `mailto:` if needed) | `href={userUrl}` without a scheme check (`javascript:`) |
| SQL | Bound parameters | String building |
| Shell | Avoid; else `execFile`/`spawn` with an args array, no shell | `exec(\`convert ${name}\`)` |
| File paths | Generated names; resolve and confirm the path stays inside the base dir | `path.join(base, req.query.file)` alone |
| Redirects | Relative paths only, or an allowlist of hosts | `redirect(req.query.next)` |
| Logs | Structured logging (JSON fields); strip CR/LF | Concatenated strings with user input |
| LLM prompts | Treat model output as untrusted input; never let it pick tools/URLs/SQL without checks | Executing or rendering model output as HTML/code |

## File uploads

- Limit size before reading the whole body; limit count.
- Check type by content (magic bytes) and an allowlist of extensions; do not trust
  `Content-Type` or the file name.
- Store outside the web root or in object storage, under a generated name; never execute.
- Serve user files from a separate domain or with `Content-Disposition: attachment` and
  `X-Content-Type-Options: nosniff`; SVG and HTML uploads can carry script.
- Re-encode images server-side if you display them (also strips EXIF location data).
- Storage rules / bucket policies enforce size, type and owner path (`firebase-security.md`,
  `platform-security.md`).
- Scan for malware when files are shared between users.

## Mobile specifics

- Deep links / universal links: validate every parameter; never perform state-changing actions
  from a link without user confirmation; prefer universal links (verified domains) to custom
  URL schemes for anything sensitive.
- Web views: disable JavaScript unless needed; never expose a native bridge to remote content;
  only load allowlisted origins.
