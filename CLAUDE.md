# CLAUDE.md

Guidance for Claude when working in this repository. Keep it short; details live in `docs/`.

## Business context

- **OperantScale** (https://operantscale.com) is a digital agency that works only with **auto detailing businesses**: websites, online booking, customer and lead management, automation and marketing.
- Market is **international**. Do not describe it as US-only.
- Do **not** publish pricing, client results, ratings or testimonials unless the owner provides and approves them.
- Not a generic "AI automation agency". Talk about practical business problems: being found, explaining services, taking bookings, following up, bringing customers back.

## Audience and search intent (important)

The audience is **detailing business owners and operators (B2B)**, not vehicle owners looking for a detailer.

- Target: "website design for auto detailers", "booking system for detailers", "CRM for detailing businesses", "marketing for auto detailing businesses".
- Do not target or write for consumer queries such as "car detailing near me".

## Stack (verified from package.json)

TanStack Start (React 19, SSR, file-based routing) · Vite 8 · Tailwind CSS v4 · Nitro (beta, `vercel` preset) · `motion` · `lucide-react` · `zod` 4 · Resend · MongoDB Atlas (`mongodb` driver, server-side only) · GA4 (consent-gated) + Vercel Analytics + Speed Insights · hosted on Vercel.

## Repository map

```
src/routes/            pages (__root.tsx, index, free-trial, contact, privacy-policy, terms); routeTree.gen.ts is generated
src/components/site/   header, footer, logo, primitives.tsx, reveal.tsx, cookie-consent.tsx, home/ sections
src/components/ui/     magic-text.tsx
src/lib/               seo.ts, site.ts (shared content), analytics.ts, consent.ts,
                       free-trial.ts (the offer), trial.functions.ts (the application, the only form),
                       email-service.ts, mongo.server.ts, spam.ts, motion.ts, use-reveal-state.ts, utils.ts
src/styles.css         brand tokens, @font-face, type utilities, animations
public/                fonts, favicons, og-image.png, logo, robots.txt, sitemap.xml, llms.txt
src/components/demo/, src/lib/demo/   the booking and CRM demo (see docs/architecture.md)
vite.config.ts         plugins, security headers, redirects (Nitro routeRules)
.github/               CI workflow (ci.yml) and pull request template
.nvmrc / .npmrc        Node 24; engine-strict=true
```

## Commands (from package.json)

- `npm ci` install · `npm run dev` dev server · `npm run build` production build · `npm run preview`
- `npm run lint` ESLint · `npx tsc --noEmit` type check (listed in README) · `npm run format` Prettier (rewrites files)

Toolchain: **Node 24.x and npm 11+**, enforced by `engines` in package.json plus `engine-strict=true` in `.npmrc` (`npm ci` stops with `EBADENGINE` on anything else). Use `nvm use` (reads `.nvmrc`). Vercel builds with Node 24.x. `npm test` runs the form-interest and demo tests with Node's own runner. Before proposing any code change as done, run `npx tsc --noEmit`, `npm run lint`, `npm test` and `npm run build`, and report any you could not run. GitHub Actions (`.github/workflows/ci.yml`) runs the type check, lint and build on every PR to `main` and every push to `main`; it does not deploy.

## Conventions

- Read `src/lib/site.ts` before editing services or form interests; pages read from it.
- One form only, at `/free-trial`. CTAs lead there; pass `interest` to `ButtonLink` or `ClosingCta` on pages about one service. `/contact` has no form.
- Use `pageHead()`, `jsonLd()` and schema helpers from `src/lib/seo.ts` for every route head. New routes must be added to the `SitePath` type in `primitives.tsx` and to `public/sitemap.xml` and `public/llms.txt`.
- Reuse primitives (`ButtonLink`, `TextLink`, `Breadcrumbs`, `ClosingCta`) and brand tokens; do not add new colors, fonts or radii without checking `docs/brand.md`.
- Server-only code goes in server functions or `*.server.*` files (import protection is enabled). Never import secrets into client code.
- Animations must respect `prefers-reduced-motion` (see `useReducedMotionSafe`, `useRevealState`). Content must be visible in server HTML without JS.
- TypeScript is strict (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`). Prettier formatting.

## SEO essentials

- Every page: unique title, description, canonical, one H1, logical H2/H3, server-rendered content.
- Structured data must describe only what is true and visible. No fake reviews or ratings.
- Never invent search volumes, rankings, traffic or metrics. Label estimates and unresearched items.
- Details: `docs/seo/strategy.md`, `docs/seo/keyword-map.md`.

## Security and data

- Never commit `.env` or print secret values. Env var names are listed in `docs/architecture.md`.
- Application data is personal data: do not send it to analytics or logs beyond what exists.
- GA4 loads only after the visitor accepts analytics (`CookieConsent`, `lib/consent.ts`). Never add Google tags to the head or call `gtag` directly; use `trackEvent()`. Any new cookie or tracker needs the consent flow and a privacy policy update.
- See `docs/security.md` before touching the form, the database or headers.

## Approval rules

Explicit owner approval is required before: committing, pushing, merging, deploying, DNS or Vercel settings changes, database access or index changes, dependency changes, deleting files, publishing content externally, or creating recurring tasks. Never overwrite or discard existing work.

## Documentation

- `docs/brand.md` brand, voice, design rules
- `docs/architecture.md` technical architecture and environment
- `docs/seo/strategy.md` SEO, AEO and GEO strategy and known gaps
- `docs/seo/keyword-map.md` keyword-to-page map and research status
- `docs/content/plan.md` content inventory and plan
- `docs/security.md` security controls and backlog
- `docs/decisions.md` decision log
- `docs/technical-baseline.md` verified toolchain and check results
- `docs/growth/competitor-research.md` market data, competitors, differentiation
- `docs/growth/90-day-roadmap.md` prioritized growth plan and PR breakdown
- `docs/growth/measurement-baseline.md` analytics access and baseline data

Update the relevant doc when a change makes it out of date.
