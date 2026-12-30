# 90-day organic growth roadmap

Start: **2026-12-19**. Based on `docs/seo/keyword-map.md`, `docs/growth/competitor-research.md` and `docs/growth/measurement-baseline.md`. Every website change goes through its own PR with type check, lint, build and a Vercel preview check. New commercial copy, positioning changes and client proof need owner approval before merge.

## What the data changes about the plan

- B2B search demand is small (10 to 110 US searches a month per commercial phrase). Search will not fill the pipeline in 90 days. The website's first job is to **convert the people outreach and Instagram already send** (they are the only real traffic today), and its second job is to start ranking for the low-volume, high-intent phrases.
- So the roadmap pairs SEO work with conversion work and a manual lead log, and judges success by qualified enquiries, not traffic.

## Days 1 to 30: foundation

Phase 9 (2026-12-19): technical audit done; P0/P2 fixes in draft PR #15 (llms.txt client entry removed, robots grouped by purpose, `/favicon.ico` and `/services` redirects, brand-led homepage title). Audit table: `docs/seo/strategy.md`.

### Days 1 to 15 (owner actions in bold)

| Task                                                                                                        | Owner                              | Depends on     | Done when                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Give access to Search Console and GA4** (add a Google account, or connect Chrome so Claude can read them) | Owner                              | -              | Property verified, data readable                                                                                                                           |
| Submit sitemap; check coverage, manual actions, security issues, generative AI features setting             | Claude                             | Access         | Recorded in measurement baseline                                                                                                                           |
| Set up Bing Webmaster Tools (import from Search Console)                                                    | Owner + Claude                     | Search Console | Verified                                                                                                                                                   |
| Start a manual lead and outreach log (topic, country, segment, source, qualified, outcome)                  | Owner (Claude can draft the sheet) | -              | Log in use                                                                                                                                                 |
| Approve the four-page architecture and page outlines                                                        | Owner                              | This report    | Done 2026-12-19 (URL plan and pages 1–2 approved; see `docs/decisions.md`)                                                                                 |
| Decide on Precision Toronto                                                                                 | Owner                              | -              | Decided 2026-12-19: on hold, no page for now                                                                                                               |
| Answer the FAQ inputs                                                                                       | Owner                              | -              | Partly done 2026-12-19 (policies in `docs/decisions.md`); still open: timelines, tools with hands-on experience, CMS approach (see `docs/content/plan.md`) |

### Days 16 to 30: commercial architecture and quick wins

| PR                                     | Contents                                                                                                                                                                                                                                                                                                                                                       | Approval needed                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| PR A: homepage FAQ and small SEO fixes | Visible FAQ (owner-approved answers); fix duplicated About H2 text for crawlers; `noindex` and proper title on 404; add the visible label "Your customer searches" to the Opportunity demo (Option A); rename the hero sample business to "Your Detailing Studio". `areaServed`/`knowsAbout` on Organization are left out until the owner confirms the wording | Done: #10, live 2026-12-19        |
| PR B: booking and follow-up page       | `/services/booking-and-follow-up-for-detailers`, `Service` + `BreadcrumbList`, sitemap, llms.txt, `SitePath` type                                                                                                                                                                                                                                              | Done: #11, live 2026-12-19        |
| PR C: website design page              | `/services/website-design-for-detailers`, same pattern; a Services entry in the navigation; homepage service links to both pages                                                                                                                                                                                                                               | Done: #12, live 2026-12-19        |
| PR D: contact page qualification       | Optional "business type" (mobile / studio / coating-PPF / starting out) and "country" fields; add the selected topic to the `form_success` event (no personal data). Touches analytics, so confirm it stays inside the existing consent flow                                                                                                                   | Owner approval (analytics change) |

Phase 8 order (owner-approved 2026-12-19): docs PR, then PR A, PR B, PR C, then a compact mobile cookie banner PR (layout only, consent, privacy and analytics unchanged). **Status: all done.** Owner merged #9 (docs), #10 (PR A), #11 (PR B), #12 (PR C) and #13 (cookie banner) on 2026-12-19; `main` `b66f343` was promoted to production with owner approval and verified live (see `docs/technical-baseline.md`). Not started: PR D (contact qualification), PR E (Precision Toronto), PR F, PR G, PR H (homepage repositioning). Page copy and decisions: https://claude.ai/artifact/1JPtRmsNFL2mu3oeiU42jQ.

## Days 31 to 60: topical authority

| Task                                                                                                                       | Approval needed                    | Done when                                   |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------- |
| Small article route (`/guides/...`) using the existing page primitives                                                     | Owner (new section of the site)    | Template live, in sitemap and llms.txt      |
| Guide #1: detailing website checklist (`docs/content/plan.md`, content cluster plan)                                       | Copy approval                      | Published, linked to the website page       |
| Guide #2: choosing booking software (after the owner's tools answer)                                                       | Copy approval + tools confirmation | Published, linked to the booking page       |
| PR D: contact form qualification fields (superseded 2026-12-30: one form at `/free-trial` asks for location and interests) | Owner (touches analytics events)   | Merged                                      |
| PR F/G: Google visibility and marketing pages, only once delivery is confirmed                                             | Owner facts + copy approval        | Pass the three-part test in the keyword map |
| PR H: homepage hero (also fixes the banner covering the CTA on short phones)                                               | Positioning approval               | Merged                                      |
| PR E: Precision Toronto page                                                                                               | Owner + written client permission  | On hold                                     |
| Off-page: LinkedIn page and Instagram consistency (competitor research, section 5)                                         | Owner                              | Same name and description everywhere        |

## Days 61 to 90: visibility and refinement

| Task                                                                    | Measure                                                               |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Search Console and Bing review of every indexable page                  | Indexed? Impressions? Which queries?                                  |
| Title and description tests where impressions exist but CTR is low      | CTR change over 4 weeks                                               |
| AI visibility test set, first two monthly runs (measurement baseline)   | Mentioned / cited per question and platform                           |
| Guides #3–#5 only if Search Console or the AI test shows related demand | Impressions on the guide topics                                       |
| Conversion review                                                       | Contact visits, form starts, enquiries by topic and source (lead log) |
| Re-check competitor SERPs for the primary phrases                       | Position changes, new entrants                                        |

These are activities and measures, not promised outcomes. Rankings, AI citations and traffic are not guaranteed.

## Success criteria at day 90 (no numeric traffic targets until a baseline exists)

- Search Console and Bing connected; all commercial pages indexed.
- Four service pages live (or two if the owner prefers to stage), each with a visible FAQ and correct schema.
- Every enquiry logged with topic, source and segment.
- First non-branded impressions recorded for the primary phrases.
- A decision on which offer angle converts best in outreach, based on the log.

## Responsible workflow

Claude: research, drafts, implementation PRs, checks, documentation. Owner: approvals, business facts, client permissions, account access, sending outreach. Nothing is merged or deployed without owner approval and green CI.
