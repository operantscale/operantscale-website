# Security

Status as of 2026-12-18. Each item is labelled **Confirmed** (verified in code, the live site or a tool result), **Needs verification** (plausible risk, not confirmed against live systems) or **Hardening** (not a vulnerability, an improvement).

## Current status (2026-12-18)

| Item                              | Status                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| zod advisory GHSA-mrhx-c7xc-m3w5  | **Resolved in production**: zod 4.6.7 (PR #5, `bfb71af`); `npm audit` 0 vulnerabilities                      |
| Server-side oversized-array guard | **Deployed** (PR #4, `3166e25`); kept as defence in depth                                                    |
| MongoDB Atlas access              | **Owner action**: database user limited to `readWrite` on `operantscale`, long random password               |
| Preview environment isolation     | **Confirmed 2026-12-29**: secrets exist for production only, so previews cannot save enquiries or send email |
| `www.operantscale.com`            | **Outstanding**: not attached in Vercel, fails TLS under HSTS `includeSubDomains`                            |

Everything below marked "Proposed" or "Recommended" is a recommendation, not an approved decision. Approved decisions live in `docs/decisions.md`.

## Existing controls (confirmed)

**HTTP headers** (Nitro `routeRules` in `vite.config.ts`, all routes):

- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

**Secrets:** `.env` and variants are gitignored; `.env.example` holds placeholders only. The database address and Resend key are read only inside the server function and email service. TanStack Start import protection blocks `*.server.*` files and `server-only` from the client bundle.

**Error handling:** the server function only returns predefined visitor-safe messages; internal errors are logged server-side, never returned.

## Application form

`submitTrialApplication` in `src/lib/trial.functions.ts`, the only public form since 2026-12-30 (the contact form and `submitDiscoveryRequest` were removed):

- Input guard (`assertBoundedInput`) runs first inside the server function's `.validator()`, before zod: it rejects input that is not a plain object and `services` or `interests` lists longer than their choices. It started as a mitigation for GHSA-mrhx-c7xc-m3w5 (PR #4) and stays as defence in depth after the zod 4.6.7 upgrade.
- zod schema with length limits on every field; services, interests and booking method accept only the choices shown.
- Control and zero-width characters stripped; whitespace normalised.
- Website and social input normalised to an `https://` URL; rejects credentials in URLs, non-http(s) schemes and invalid hosts.
- Honeypot field (`company_url_confirm`): bots get a fake success; nothing is stored or emailed.
- Minimum fill time of 3 seconds. Rate limit: 5 submissions per IP per 10 minutes (see limitations). It runs after validation.
- Storage before email; email failures are logged, not exposed. A resent application gets the same `_id` and is dropped.
- Emails HTML-escape all values, link only http(s) URLs, and strip line breaks from subjects. The confirmation repeats the first name and the chosen interests, never free text.
- Answers are never sent to Google Analytics. The `service` parameter comes from the link that was clicked.

## MongoDB Atlas access

- **Server only:** `MONGODB_URI` is read in server code. The browser never talks to the database and there is no public key.
- **Network:** Vercel's Hobby plan has no fixed outgoing addresses, so the Atlas access list has to allow every address (`0.0.0.0/0`). The password and TLS are then the only barrier: use a long generated password, and a user limited to `readWrite` on `operantscale`.
- **Queries** are built from server-side values and zod-checked strings, never from raw request objects, so visitors cannot pass query operators.
- **Logs:** a failed save logs only the kind of error, never the enquiry or the address.
- **Backups:** the free tier has none. The notification email is the second copy of each enquiry.
- **Space:** 512 MB in total. Demo photos are at most 1 MB each and gone after 24 hours; a flood could still fill the cluster and block enquiries.
- **Old Supabase project:** its table allows public inserts and still holds past enquiries (personal data). They were copied to MongoDB on 2026-12-29, so the project can be deleted once the MongoDB version is live.

## Interactive demo (2026-12-29, not deployed)

- **Ownership:** no server function accepts a session, workspace or owner id. The owner is the SHA-256 hash of the `os_demo` cookie (256-bit random, HttpOnly, SameSite=Lax, Secure on https), so the database never holds a usable token.
- **Collections** `demo_workspaces` and `demo_photos` hold nothing else, and the demo never touches `enquiries`.
- **Input:** 20 KB cap, then zod with length and count limits; prices, durations, free times and customer matching come from the server. Text has control characters stripped and React escapes it. Workspaces have record limits.
- **Photos:** resized in the browser (which drops EXIF), 1 MB and 12 per workspace, type decided by the file's first bytes (JPEG, PNG, WebP), stored under random ids, served with `no-store` to their owner and a 404 to anyone else.
- **Rate limits:** 20 new sessions per IP and 30 photos per owner in 10 minutes, 90 actions per owner a minute. In memory per instance, with the limits described below.
- **Analytics:** `analyticsUrl()` removes record ids and the query from demo addresses before GA4, Vercel Web Analytics or Speed Insights see them. CRM search text is kept in the history entry, never in the URL, because it can be a name.

## Dependency advisories

- Details and exposure assessment: `docs/technical-baseline.md`.
- **GHSA-mrhx-c7xc-m3w5 (zod < 4.6.6, High):** memory exhaustion when validating oversized constrained collections. The public form validates an array (`helpTopic`); a local test measured about 120 MB of heap from a 1.2 MB request on zod 3.25.76.
  - Mitigation: the input guard above (deployed 2026-12-18, PR #4).
  - **Fixed (Phase 4B, PR #5, commit `bfb71af`, deployed to production 2026-12-18):** zod upgraded `3.25.76` → `4.6.7` (`^4.6.7`, latest stable at the time). With Node 24.24.0 / npm 11.21.3, `npm audit` and `npm audit --omit=dev` report **0 vulnerabilities**. Production now runs zod 4.6.7; the advisory is resolved.
  - zod 4.6.7 stops at the array limit: 300,000 invalid topics give 1 issue in about 1.4 ms with no measurable heap growth (zod 3: 300,001 issues, ~190 MB, ~0.5 s). The guard stays as defence in depth.
  - Schema changes: `errorMap` → `error` on the topic array (plus an explicit `.max()` message, which zod 3's `errorMap` supplied), `ZodIssueCode.custom` → `"custom"`, `z.string().email()` → `.pipe(z.email())` after the length checks. Visitor messages are unchanged; see `docs/technical-baseline.md`.
- **Hardening:** `nitro` is pinned to a beta (`3.0.260603-beta`). Track releases and move to a stable version when TanStack Start supports one.
- Earlier advisories were addressed on 2026-10-07 (commits `01d2550`, `b5da2fd`).

## Rate-limiting limitations (confirmed, documented in code)

The limiter in `src/lib/spam.ts` is an in-memory `Map` per serverless instance: it resets on cold starts and is not shared between instances, so a determined sender can exceed 5 per 10 minutes. Upgrade path if abuse appears: a shared store (a MongoDB collection with a TTL index, or Vercel KV/Upstash), or Vercel Firewall rate-limit rules, or Vercel BotID for the form.

## CSP considerations

- **Confirmed:** no `Content-Security-Policy` header is set.
- Scripts that a CSP must allow today: same-origin app bundles, `https://www.googletagmanager.com` (gtag), Vercel Analytics and Speed Insights (`/_vercel/insights/script.js`, `/_vercel/speed-insights/script.js`, same origin), and inline scripts (the gtag bootstrap, JSON-LD and TanStack hydration data). GA also connects to `*.google-analytics.com` / `*.analytics.google.com`.
- Inline scripts mean a strict CSP needs nonces or hashes. Start with `Content-Security-Policy-Report-Only` to collect violations before enforcing.

## Preview environment

- **Confirmed (Vercel API, names and targets only, 2026-12-29):** the secrets are set for **production only**. Previews can neither store enquiries nor send email, and the demo's booking form and CRM show their error message there. To test them on a preview, add a `MONGODB_URI` for a separate test cluster to the preview target.
- The GitHub repository is public, so anyone can open a PR from a fork; Vercel does not build fork PRs with secrets by default, but this was not verified for this project.

## Infrastructure

- **Confirmed:** `www.operantscale.com` is not attached in Vercel and fails TLS. Combined with HSTS `includeSubDomains; preload`, browsers that have seen the apex will refuse www outright. Fix: attach www in Vercel with a 308 redirect to the apex, plus DNS. Needs approval (domain/DNS change).
- **Confirmed:** `agency-operations-partner.vercel.app` is still attached and serves the site. Low risk (canonicals point to the apex). The project has deployment protection `all_except_custom_domains`, so this host is likely behind Vercel login (not verified). Consider removing it.

## Security backlog

| #   | Item                                                                                                                                     | Type                          | Needs approval   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------- |
| 1   | Attach www with redirect to apex                                                                                                         | Outstanding (confirmed issue) | Yes (DNS/Vercel) |
| 2   | Delete the old Supabase project (enquiries already copied)                                                                               | Owner action                  | Yes (data)       |
| 3   | ~~Upgrade zod to 4.x~~ Done: guard (PR #4) and zod 4.6.7 (PR #5), deployed 2026-12-18                                                    | Resolved                      | n/a              |
| 4   | Add CSP in report-only mode, then enforce                                                                                                | Hardening                     | Yes (code)       |
| 5   | Shared or edge rate limiting for the form                                                                                                | Hardening                     | Yes              |
| 6   | Move Nitro off beta when possible                                                                                                        | Hardening                     | Yes (dependency) |
| 7   | ~~Isolate preview env vars from production~~ Done: all secrets are production only (checked 2026-12-29)                                  | Resolved                      | n/a              |
| 8   | ~~Review the privacy policy for Vercel Analytics, Supabase and Resend processing~~ Done 2026-12-19 (policy rewrite and GA4 consent gate) | Resolved                      | n/a              |

## Privacy

Technical facts (verified in code, 2026-12-19):

- **GA4** loads only after opt-in (`CookieConsent`). Before a choice, or after Reject, no request goes to Google and no `_ga` cookie is set. Verified with Playwright against a production build: no `googletagmanager.com` request or `_ga*` cookie before acceptance; after acceptance `consent default` (denied) → `consent update` (analytics only) → `config` → `page_view`; after withdrawal `ga-disable` is set, the cookies are deleted and later navigation sends nothing.
- **Consent record**: `localStorage` `os_consent`, on the device only. Application answers never reach analytics (only `form_success` and similar events with fixed parameters).
- **Processors**: Vercel (hosting, server function, Web Analytics, Speed Insights), MongoDB Atlas (enquiries and demo storage, AWS us-east-1), Resend (admin notification and visitor confirmation email; Resend states it stores email data in the US), Google (GA4, opt-in only).
- **Retention**: no automatic deletion of `enquiries` exists. The policy says enquiries are kept only as long as needed and deleted on request, which matches current practice (manual). Resend states email and log data is kept 30 days on Free/Pro/Scale plans.

Recommendation (needs owner decision, not implemented): keep enquiries that do not become clients for **12 months** after the last contact, then delete them; review monthly by hand, or add a TTL index on `createdAt`. Twelve months covers slow sales cycles without keeping cold leads indefinitely. Once decided, publish the period in the policy.

Items for jurisdiction-specific legal review (not settled here):

- Whether cookieless Vercel Web Analytics and Speed Insights need prior consent under ePrivacy/PECR in the EU/EEA/UK (they read device data such as browser and screen; Vercel does not state a consent position).
- Whether a named legal entity and postal address must be shown as controller.
- International transfer wording (US storage at Resend and MongoDB Atlas).
- Retention period and any notice for enquiries.

Nothing in the code or the policy claims GDPR, UK GDPR, ePrivacy, PECR or other compliance.
