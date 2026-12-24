# SEO, AEO and GEO strategy

Status as of 2026-12-19 (Phase 7, reconciled in Phase 8). "Verified" means checked in code and, where noted, in the live HTML or a data source named in the row. Keyword numbers live in `docs/seo/keyword-map.md`; the measurement baseline lives in `docs/growth/measurement-baseline.md`.

## Summary

- The site is technically sound for its size (SSR, clean metadata, sitemap, robots, structured data that matches visible content). The problem is not technical: it is that there is **one commercial page**, so Google has almost nothing specific to rank, and DataForSEO detected **zero ranked US keywords** for operantscale.com at its 2026-12-19 snapshot (a third-party estimate, not Google data). Actual indexing and query performance are **unverified** until Search Console is connected.
- B2B search demand for "websites / booking / CRM / marketing for detailers" is **real but small** (third-party estimates of 10 to 110 US searches a month per phrase; less elsewhere; not guaranteed demand). Organic search is a slow-building channel that supports credibility and catches high-intent buyers; in the next 90 days most enquiries will still come from direct outreach and social (Instagram and Facebook already send most referred visits, see the measurement baseline).
- Strategy: build **four focused service pages** that answer what a detailing owner needs to know before contacting us, add genuine FAQs and one honest project page, then add a small number of guides where the data shows demand. No mass-produced pages.

## How to read the data in these docs

- **Search volumes** (DataForSEO, Google Ads averages) are third-party estimates rounded into buckets. They show order of magnitude, not guaranteed demand.
- **CPC** is an advertising bid indicator. A high CPC suggests advertisers value the click; it is not proof that the traffic converts into customers.
- **Competitor differentiation** in `docs/growth/competitor-research.md` is a positioning hypothesis based on public websites. It is not a claim that no one else offers the same thing.
- **Baseline**: no Google or Bing referrals were recorded in the available 30-day Vercel data, and DataForSEO detected zero ranked US keywords at its 2026-12-19 snapshot. Search Console has not confirmed anything yet; indexing and query performance stay unverified until it is connected.

## Audience and search intent

- **Who we want to reach:** owners and operators of auto detailing businesses (mobile detailers, studios, ceramic coating and paint correction specialists), internationally.
- **Intent we target:** commercial and informational B2B intent about running and growing a detailing business: websites, booking, CRM and lead follow-up, local SEO, marketing.
- **Intent we do not target:** consumers looking for a detailer ("car detailing near me", "ceramic coating price"). Ranking for these brings the wrong visitors. When a keyword is ambiguous, check the live SERP: if results are detailing shops, it is consumer intent.

## Positioning in search

Specialist, not generalist: "the digital partner for detailing businesses". Pages should be specific to detailing operations (packages, quotes, deposits, mobile scheduling, vehicle records, reminders, reviews) so they are clearly more relevant than generic agency pages. No pricing, no invented results.

## Technical SEO architecture (verified)

| Element                                 | Implementation                                                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Rendering                               | SSR via TanStack Start; headings and copy are in the initial HTML (live check)                                  |
| Titles, descriptions, canonicals, OG, X | `pageHead()` in `src/lib/seo.ts`, per route; root sets defaults that routes override                            |
| Robots meta                             | `index,follow,max-image-preview:large` site-wide (root)                                                         |
| Canonical host                          | `https://operantscale.com` (no trailing-slash variants beyond `/`)                                              |
| Structured data                         | `Organization` (all pages, root), `WebSite` (home), `BreadcrumbList` (contact, privacy, terms)                  |
| robots.txt                              | Allows all; groups named crawlers by purpose (search, fetch for a person, training) since PR #15; links sitemap |
| sitemap.xml                             | Static file, 4 URLs, hand-edited `lastmod`                                                                      |
| llms.txt                                | Business summary, services, pages, contact. Client project entry removed in PR #15 (no public permission)       |
| 404                                     | Real HTTP 404 with recovery links (live check)                                                                  |
| Redirects                               | 308s for legacy paths in `vite.config.ts`                                                                       |
| Share image                             | `og-image.png` 1200x630, same for all pages                                                                     |
| Performance basics                      | Self-hosted fonts with preload, WebP logo with dimensions, no hero image                                        |

## Current on-page targets and baseline (verified live 2026-12-19)

| Page              | Title                                                                                                                                         | Status      | Notes                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------- |
| `/`               | Digital Agency for Auto Detailing Businesses \| OperantScale (PR #15; before: Website Design, Booking Systems & Marketing for Auto Detailers) | 200         | One H1, 5 H2, 10 H3; Organization + WebSite JSON-LD; links to `/contact?topic=…` for 3 areas |
| `/contact`        | Contact OperantScale \| Let's Talk About Your Detailing Business                                                                              | 200         | Form with topic preselect; GA4 events after consent                                          |
| `/privacy-policy` | Privacy Policy \| OperantScale                                                                                                                | 200         | Updated 2026-12-19                                                                           |
| `/terms`          | Terms of Use \| OperantScale                                                                                                                  | 200         |                                                                                              |
| unknown path      | -                                                                                                                                             | 404         | Real 404 status                                                                              |
| `www.` host       | -                                                                                                                                             | 308 to apex | Fixed in Phase 6                                                                             |

Search Console: **not connected in this environment**; indexing status, queries and impressions are unverified. No Google or Bing referrals were recorded in the available 30-day Vercel Web Analytics data (2026-11-19 to 2026-12-19). This does not prove zero impressions or zero indexed pages.

## Commercial architecture (Phase 7 plan; first two pages live 2026-12-19)

| URL                                             | Primary cluster                                                       | Purpose                                                                                                                                                         | Priority                                                                              |
| ----------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `/services/booking-and-follow-up-for-detailers` | B: booking software, detailing CRM, missed-call text back             | Positioning hypothesis (not an exclusive claim): how enquiries turn into booked, reminded, returning customers, using the owner's existing tools where possible | P1                                                                                    |
| `/services/website-design-for-detailers`        | A: detailing website design                                           | Websites built to turn Instagram/Google visitors into bookings                                                                                                  | P1                                                                                    |
| `/services/google-visibility-for-detailers`     | C: auto detailing SEO, Google Business Profile                        | Local visibility done honestly (no ranking promises)                                                                                                            | P2                                                                                    |
| `/services/marketing-for-detailers`             | D: detailing marketing, leads, Google/Meta ads, reviews, reactivation | Paid and retention marketing, tied to the booking flow                                                                                                          | P2                                                                                    |
| `/work/precision-toronto`                       | Evidence (brand + project)                                            | Factual project page                                                                                                                                            | On hold (owner, Phase 8): not created until facts and client permission are confirmed |

Full outlines: `docs/content/plan.md`. Rationale and the merge decisions: `docs/growth/90-day-roadmap.md`. Status: `/services/booking-and-follow-up-for-detailers` and `/services/website-design-for-detailers` are live (PRs #11, #12). `/services/customer-follow-up-for-detailers` was added at the owner's request on 2026-12-24 and is not deployed yet. The other three URLs are still proposals; each is built only after the owner approves its copy (`/work/precision-toronto` is on hold).

## Known gaps

| Gap                                                                                                          | Status                                                                                           | Priority                                       |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| Only one commercial page; no service pages for individual B2B topics                                         | Partly closed: booking and website pages live (#11, #12)                                         | High                                           |
| FAQ content from the earlier SEO pass (PR #2) removed in the revamp                                          | Closed: homepage FAQ live (#10)                                                                  | Medium                                         |
| No `Service`/`OfferCatalog` schema; `Organization` lacks `areaServed`, `knowsAbout`                          | Partly closed: `Service` on both service pages; `areaServed`/`knowsAbout` wait for owner wording | Medium-low                                     |
| Real client work (Precision Toronto) not shown on the site                                                   | Verified                                                                                         | Medium                                         |
| About H2 text appears twice to crawlers (screen-reader copy + animated copy)                                 | Closed (#10)                                                                                     | Low                                            |
| Hero H1 text extraction                                                                                      | Rechecked 2026-12-19: words now separated                                                        | Closed                                         |
| 404/error pages carry `index,follow` and default title                                                       | Closed (#10): `noindex,follow`, "Page not found" title                                           | Low                                            |
| Sitemap maintained by hand                                                                                   | Verified                                                                                         | Low (grows with pages)                         |
| `agency-operations-partner.vercel.app` serves the same site (canonicals point to apex)                       | Verified; removal pending owner (Phase 6)                                                        | Low                                            |
| Indexing status, queries, impressions, clicks                                                                | **Needs access** (Search Console)                                                                | Blocker for measurement                        |
| Keyword demand and competitor data                                                                           | Done 2026-12-19 via DataForSEO (keyword map)                                                     | Closed                                         |
| DataForSEO detected zero ranked US keywords for operantscale.com (snapshot 2026-12-19; third-party estimate) | Recorded 2026-12-19                                                                              | High (addressed by service pages, not tweaks)  |
| Conversion events only reach GA4 after consent; no server-side count of enquiries by topic                   | Verified in code                                                                                 | Medium (measurement; see measurement baseline) |

## Phase 9 audit (2026-12-19)

Live checks on https://operantscale.com (curl and Playwright, 2026-12-19) plus a code review. Fixes ship in draft PR #15; nothing merged or deployed without owner approval.

### Official guidance used

| Source (read 2026-12-19)                                                                                                                          | Guidance applied                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google, Guide to optimizing for generative AI features (updated 2026-12-02): developers.google.com/search/docs/fundamentals/ai-optimization-guide | No special markup or files; page must be indexed and snippet-eligible; site must be included via the Search Console generative AI setting; don't create pages for every query variation (scaled content abuse); structured data helps rich results, not AI features |
| Google, Control how your content is used for generative AI (2026-11-24): developers.google.com/search/docs/fundamentals/gen-ai-controls           | `Google-Extended` controls Gemini training and grounding only; it does not affect Search or AI Overviews. `nosnippet`/`max-snippet` limit AI Overview use                                                                                                           |
| Google, common crawlers (2026-07-14): developers.google.com/search/docs/crawling-indexing/google-common-crawlers                                  | `Google-Extended` is a robots.txt token only, not a separate crawler                                                                                                                                                                                                |
| Google spam policies (2026-11-23): developers.google.com/search/docs/essentials/spam-policies                                                     | Scaled content abuse and scraping: no mass or thin pages, no rewritten competitor content                                                                                                                                                                           |
| Bing Webmaster Guidelines: bing.com/webmasters/help/webmaster-guidelines-30fba23a                                                                 | Sitemaps, crawlable links, IndexNow for changes, no keyword stuffing or "engineered language" to trigger citations; same index feeds Copilot grounding                                                                                                              |
| Bing AI preferences: bing.com/webmasters/help/new-ai-preferences-2t1cc16d                                                                         | Separate page-level AI Training and AI Grounding preferences; Allow is the default, no action needed                                                                                                                                                                |
| OpenAI crawlers: platform.openai.com/docs/bots                                                                                                    | `OAI-SearchBot` = ChatGPT search; `GPTBot` = training; `ChatGPT-User` = user-initiated, robots.txt may not apply                                                                                                                                                    |
| Anthropic crawlers: support.claude.com/en/articles/8896518                                                                                        | `ClaudeBot` = training; `Claude-SearchBot` = search quality; `Claude-User` = user-initiated                                                                                                                                                                         |
| Perplexity crawlers: docs.perplexity.ai/guides/bots                                                                                               | `PerplexityBot` = search, not training; `Perplexity-User` = user-initiated, generally ignores robots.txt                                                                                                                                                            |

### AI crawler policy

All allowed (unchanged). Search and user-fetch agents should stay allowed for visibility. Training agents (GPTBot, ClaudeBot, Google-Extended) are allowed today; blocking them is an **owner decision** and would not remove the site from those companies' search. No cloaking: crawlers get the same HTML as people. `llms.txt` is kept as a plain summary of visible content; Google ignores it and no assistant is known to guarantee using it.

### Prioritized findings

| #   | Issue                                                                              | URL                         | Severity         | Evidence (2026-12-19)                                | Fix                                                              | Status        |
| --- | ---------------------------------------------------------------------------------- | --------------------------- | ---------------- | ---------------------------------------------------- | ---------------------------------------------------------------- | ------------- |
| 1   | Client project named publicly without written permission                           | /llms.txt                   | P0               | "Work" section named Precision Toronto               | Entry removed                                                    | Done in #15   |
| 2   | Homepage title targets the service pages' phrases (cannibalization risk), 81 chars | /                           | P1               | Title vs keyword map rule "homepage stays brand-led" | Brand-led title, 59 chars; description 182 → 159                 | Done in #15   |
| 3   | `/favicon.ico` 404                                                                 | /favicon.ico                | P2               | curl 404; icons live in `/favicon/`                  | 308 to `/favicon/favicon.ico`                                    | Done in #15   |
| 4   | `/services` 404 (people trim URLs)                                                 | /services                   | P2               | curl 404                                             | 308 to `/#what-we-do` until a services index exists              | Done in #15   |
| 5   | Terms H1 "Terms" vs title "Terms of Use"                                           | /terms                      | P3               | HTML                                                 | H1 "Terms of Use"                                                | Done in #15   |
| 6   | Contact description 174 chars                                                      | /contact                    | P3               | HTML                                                 | 161 chars                                                        | Done in #15   |
| 7   | Robots groups unlabeled; `Perplexity-User` missing                                 | /robots.txt                 | P3               | File                                                 | Grouped by purpose with comments; behaviour unchanged            | Done in #15   |
| 8   | Trailing slash answers 307 (temporary), not 308                                    | e.g. /contact/              | P3               | curl 307 → no-slash URL; canonical is correct        | Leave: canonicals resolve it; framework behaviour                | Accepted      |
| 9   | `http://www` takes two hops (→ https://www → apex)                                 | http://www.operantscale.com | P3               | curl 308 chain                                       | Vercel domain setting; not worth a DNS/settings change now       | Accepted      |
| 10  | Path case variants return 200 (`/Contact`)                                         | /Contact                    | P3               | curl 200; canonical points to `/contact`             | Canonical handles it                                             | Accepted      |
| 11  | Banner covers the hero CTA on phones ≤800px tall                                   | /                           | P2               | Phase 8 measurements; H1 always visible              | Needs a hero layout change (owner positioning PR H), not consent | Pending owner |
| 12  | Same share image on every page                                                     | all                         | P3               | og:image identical                                   | Per-page images later, if social sharing matters                 | Backlog       |
| 13  | Organization has no `areaServed`/`knowsAbout`                                      | all                         | P3               | JSON-LD                                              | Waits for owner wording; never an invented address               | Pending owner |
| 14  | Indexing, impressions and queries unknown                                          | all                         | P0 (measurement) | No Search Console or Bing access in this environment | Owner connects Search Console and Bing (measurement baseline)    | Pending owner |

Passed: all six routes 200 with one H1, unique titles and descriptions, self-canonical, `index,follow`, `lang="en"`, OG and Twitter tags, server-rendered content; unknown paths return 404 with `noindex,follow`; sitemap lists exactly the six indexable URLs; JSON-LD parses (Organization, WebSite, Service, BreadcrumbList, FAQPage) and matches visible text; all images have alt text; HSTS and security headers present.

### Performance (lab only)

Playwright, 2026-12-19, production. Mobile = Pixel 7 emulation, 4x CPU throttle, ~1.6 Mbps, 150 ms latency. Desktop = 1440 wide, no throttling. These are lab numbers, **not field Core Web Vitals**. Field data (Vercel Speed Insights, CrUX) was not readable here.

| Page     | Mobile LCP / FCP / CLS | Desktop LCP / CLS | JS transferred |
| -------- | ---------------------- | ----------------- | -------------- |
| /        | 1.5 s / 1.0 s / 0      | 0.5 s / 0         | 195 KB         |
| Website  | 1.2 s / 0.9 s / 0      | 0.4 s / 0         | 141 KB         |
| Booking  | 1.2 s / 0.9 s / 0      | 0.5 s / 0         | 141 KB         |
| /contact | 1.1 s / 0.9 s / 0      | 0.4 s / 0         | 169 KB         |

No performance work is needed now.

### International

`lang="en"`, no hreflang (one English version; hreflang is only for real alternates). No country pages. "Car valeting" (UK term) can appear in a UK-oriented guide where it reads naturally; it is not added to service pages.

## Internal linking principles

- Homepage service areas link to their service page (once pages exist) and to `/contact?topic=…`.
- Each service page links to the contact page with its topic preselected, to related service pages, and to relevant guides.
- Guides link up to one service page that matches their intent.
- Use descriptive anchor text (for example "online booking for detailers"), not "click here".
- Keep every indexable page within two clicks of the homepage; add new pages to header/footer only when they are core.

## AEO and GEO strategy

Google's own guidance (AI optimization guide, updated 2026-12-02, https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): no special markup or files are needed for AI Overviews or AI Mode; pages must be indexed and snippet-eligible; Google Search ignores `llms.txt` (keeping it is harmless and may help other assistants); structured data must match visible text. Search Console also has a generative AI features setting that must allow inclusion: check it once Search Console is connected.

Goal: make OperantScale easy for search engines and AI assistants to understand, extract and cite accurately. No citation or ranking is guaranteed.

- **Clear entity:** same name, description and services everywhere (site, `llms.txt`, Organization schema, Instagram, any directory listings). `siteConfig` and `organizationDescription` in `seo.ts` are the canonical wording.
- **Answer-first content:** each service page opens with a direct one or two sentence answer to "what is this and who is it for", then detail.
- **Real questions:** FAQs written from genuine prospect questions, visible on the page, rendered in server HTML.
- **Evidence:** factual project descriptions (what was built, for whom, where) with no invented metrics.
- **Crawler access:** keep AI crawlers allowed in `robots.txt`; keep content server-rendered.
- **Keep `llms.txt` current** whenever pages or services change.

## Structured data considerations

- Keep `Organization` as the single entity (`@id` `https://operantscale.com/#organization`); reference it from other schema.
- Candidates once pages exist: `Service` per service page (provider = Organization, `areaServed` only as the owner confirms it), `BreadcrumbList` on every inner page. `FAQPage` markup is optional and only for visible FAQs: Google no longer shows FAQ rich results, so FAQs are written for readers and answer engines, not for a rich result.
- Do not use `LocalBusiness` with an address unless there is a real public business address. Do not add `Review` or `AggregateRating` without real, approved reviews.
- Validate any schema change with a structured-data validator before shipping.

## Measurement plan

1. Connect Google Search Console (domain property), submit the sitemap, confirm the generative AI features setting. Add Bing Webmaster Tools (it can import from Search Console).
2. Record a baseline (indexed pages, queries, impressions) in this doc once data exists.
3. Review monthly: new queries, pages gaining impressions, crawl errors. GA4 key events (`form_success`) count only visitors who accepted analytics cookies, so the enquiry count comes from the manual lead log (see `docs/growth/measurement-baseline.md`).
