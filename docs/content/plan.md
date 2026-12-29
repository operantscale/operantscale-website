# Content plan

Inventory verified against the repository on 2026-12-18 and the live site on 2026-12-19 (updated after the Phase 8 release, `main` `b66f343`, live 2026-12-19). Everything under "Proposed" is a plan, not live content, and needs owner approval before it is written or published.

## Content rules (summary)

Specific to detailing businesses, outcome-focused, plain and honest. No pricing, invented statistics, testimonials, client logos or results. No consumer-intent content. Full voice rules: `docs/brand.md`.

## Current inventory

| Page / section                           | What it says                                                                                                                                                                                                                                                                                                                  | Source file                                                       |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Home: Hero                               | H1 "Make it easy to find, choose and book your detailing business." Lede on presence, booking and customer management; CTA "Discuss Your Business"; three capability chips; animated text-message booking demo (sample conversation)                                                                                          | `home/home-hero.tsx`                                              |
| Home: About                              | "More than a digital presence. A better way to run your detailing business." plus scroll-filled paragraphs                                                                                                                                                                                                                    | `home/home-about.tsx`                                             |
| Home: The opportunity                    | "Great detailing gets attention. A better experience earns the booking." Three points: Be easier to discover; Turn interest into bookings; Build stronger customer relationships                                                                                                                                              | `home/home-understanding.tsx`                                     |
| Home: What we build                      | "Everything you need to manage customer enquiries and bookings." Five cards (website, online booking, customer CRM, follow-ups, local SEO), each with a small working sample screen and a link to its service page                                                                                                            | `home/what-we-build.tsx`, `home/service-previews.tsx`             |
| Home: FAQ                                | "Good questions. Straight answers." Seven Q&As in a one-open-at-a-time accordion, FAQPage JSON-LD, and a "Still have a question?" prompt linking to contact                                                                                                                                                                   | `home/home-faq.tsx`                                               |
| Home: Process                            | "From your current setup to a better way of handling bookings." Interactive four-step navigator: Understand, Plan, Build, Launch, each with what we need from the client, an outcome and an example preview                                                                                                                   | `home/home-process.tsx`                                           |
| Shared closing CTA                       | "Let's make it easier for customers to enquire and book." / Request a Booking Audit, Explore the Demo. Service pages use their own heading and button in the same design                                                                                                                                                      | `primitives.tsx`                                                  |
| Service: Booking & Customer CRM          | H1 "Online booking and CRM setup for detailing businesses." Hero, three inclusions (`#online-booking`, `#customer-crm`), setup service not software, booking request or instant booking comparison, one request seen from both sides, working with current tools, customer record contents, 4 FAQs                            | `routes/services/booking-and-follow-up-for-detailers.tsx`         |
| Service: Follow-ups & Customer Retention | H1 "Keep quotes and customer follow-ups from slipping through." Hero, three inclusions, a five-step quote example, 3 FAQs                                                                                                                                                                                                     | `routes/services/customer-follow-up-for-detailers.tsx`            |
| Service: Website & Online Presence       | H1 "A detailing website that makes it easy to choose your services." Hero, three inclusions, what a detailing website should include, phone-first design, example website in three pages, template or custom comparison, how booking and quote requests work, 5 FAQs                                                          | `routes/services/website-design-for-detailers.tsx`                |
| Service: Local SEO & Business Profile    | H1 "Local SEO and Google Business Profile setup for auto detailers." Hero, three inclusions, Google's local ranking factors with source, mobile or studio profiles, one business in three places, how the work starts, what is not promised, 4 FAQs. Monthly management: the eight activities, client input, separate topics. | `routes/services/google-visibility-for-detailers.tsx`             |
| Guides index                             | H1 "Practical guides for auto detailing businesses." Lists the three guides from `src/lib/guides.ts`                                                                                                                                                                                                                          | `routes/guides/index.tsx`                                         |
| Guide: website contents                  | Short answer, pages, package wording, photos, mobile or studio, request form, location, builder or custom, ten-point checklist                                                                                                                                                                                                | `routes/guides/what-an-auto-detailing-website-should-include.tsx` |
| Guide: quote follow-ups                  | Short answer, why quotes go quiet, what a quote needs, timing (our suggestion), example messages, coating quotes, by hand or automatic, permission (Canada and UK sources), tracking                                                                                                                                          | `routes/guides/follow-up-on-detailing-quotes.tsx`                 |
| Guide: Google Business Profile           | Short answer, address or service area, name and category, services, photos, reviews, mistakes, results, link with the website. Sources: Google help pages                                                                                                                                                                     | `routes/guides/google-business-profile-for-detailers.tsx`         |
| Free trial                               | H1 "A Better Online Setup for Your Detailing Business." One preview with website, booking and CRM tabs, what's included in words, three steps, short application form, 6 FAQs                                                                                                                                                 |
| Contact                                  | "Let's talk about your detailing business." Form (name, business, email, services needed, optional phone, website or Instagram and current setup), three next steps, email and Instagram                                                                                                                                      | `routes/contact.tsx`                                              |
| Privacy Policy                           | Who we are, data collected (incl. anti-spam), purposes, emails sent, processors (Vercel, MongoDB, Resend, Google), cookies and analytics with consent controls, retention (no fixed period), requests, changes. Updated 2026-12-19                                                                                            | `routes/privacy-policy.tsx`                                       |
| Terms of Use                             | Site use, demonstrations, no guaranteed outcomes, engagements, contact                                                                                                                                                                                                                                                        | `routes/terms.tsx`                                                |
| llms.txt                                 | Summary for AI assistants, including the Precision Toronto project                                                                                                                                                                                                                                                            | `public/llms.txt`                                                 |

Notes:

- The privacy policy (2026-12-19) names every processor and the consent controls. It states no fixed retention period, no legal entity and no compliance claim; those wait on owner decisions and legal review (see `docs/security.md`, Privacy).
- There is no FAQ, service page, project page, guide or blog content on the live site today (FAQ and two service pages in progress, Phase 8).

## Proposed service pages (Phase 7 outlines, 2026-12-19)

Status (2026-12-19, owner decisions in `docs/decisions.md`): pages 1 and 2 are **live** (`/services/booking-and-follow-up-for-detailers`, PR #11; `/services/website-design-for-detailers`, PR #12), linked from the Services nav entry, homepage and footer. Their full copy is in the owner review doc: https://claude.ai/artifact/1JPtRmsNFL2mu3oeiU42jQ; where it differs from the outlines below, the review doc is newer, and the build applies the owner's Phase 8 decisions on top (see "Approved wording rules"). Pages 3 and 4 are outlines only and are not started. Keyword data: `docs/seo/keyword-map.md`. All pages use existing primitives (`Breadcrumbs`, `ButtonLink`, `ClosingCta`), `pageHead()`, `BreadcrumbList` and a `Service` schema whose text matches the page. No pricing, results, testimonials or ratings.

### Approved wording rules (owner, Phase 8)

- OperantScale sets up and connects appropriate third-party tools. It does not own or sell a booking or CRM platform.
- No tool is named as implemented or officially supported. Existing setups are assessed individually, starting from the client's current tools where possible.
- SMS, automatic replies, deposits, integrations and CRM features are described as depending on what the chosen platform supports.
- Ownership: client-owned domains and accounts in the client's business name wherever possible; customer data stays under the client's control; code ownership, licensing, hosting and handover are set in the written project agreement; no unnecessary dependence on an agency-owned account. No further contractual detail until the agreement is reviewed.
- Process: initial conversation, understand the business and current setup, written scope, agree the work, implement and test, handover. A written scope comes before paid work; no promise of a detailed free plan for every enquiry.
- After launch: handover and explanation; maintenance, further development and marketing are separate unless in scope. No warranty, support period, reply time or SLA.
- International: availability depends on operational needs, tool availability and payment support. No claim that every country or payment method is supported.
- Websites: each proposal says whether a CMS or editing interface is included. No promise that every custom site has visual editing.
- No timelines, tool names, excluded countries, results or guarantees.

Why four pages and not five: the original candidates "booking systems" and "CRM, lead management and missed-call recovery" serve the same buyer problem (enquiries not turning into booked, returning customers) and their SERPs show the same software-vendor results, so they are one page. "Local SEO" stays separate from "website design" because its SERP is agency-led with different intent. Reviews and reactivation sit on the marketing page.

### 1. Booking and follow-up for detailing businesses (P1)

- **URL:** `/services/booking-and-follow-up-for-detailers`
- **Primary:** detailing crm, auto detailing crm, detailing business software, car detailing booking system, auto detailing booking software (US estimates 10 to 50 each). **Secondary:** car detailing crm, mobile detailing crm, missed call text back (generic). **Avoid:** mobile detailing booking (consumer SERP).
- **Intent:** commercial investigation. **Segment:** busy owner-operators and small studios handling enquiries by phone, SMS, Instagram and Facebook DMs; mobile detailers who quote per car.
- **Unique purpose:** explains the path from first message to a confirmed, reminded and reviewed job, and how OperantScale sets this up around the tools the owner already uses (or recommends one) instead of selling another app.
- **Title (Phase 8 draft):** Booking & CRM Setup for Detailing Businesses | OperantScale
- **Meta description (Phase 8 draft):** We set up booking, CRM and follow-up for detailing businesses, so calls, DMs and web enquiries have a clear route to a booking. Works with your tools.
- **H1 (Phase 8 draft):** Booking, CRM and follow-up for detailing businesses
- **Sections:** answer-first intro (what this is, who it is for) · where enquiries get lost today (calls during a job, DMs, quotes with no follow-up, no-shows) · what we set up (booking or quote request, deposits where the owner wants them, confirmations and reminders, missed-call text back, customer and vehicle records, review request after the job) · working with your current tools (no tools named, per the Phase 8 wording rules) · mobile vs studio differences (travel time, service areas, multi-day coating jobs) · how a project runs (the six-step process) · FAQ · CTA. Deposits, missed-call text back and automatic messages are described as available where the chosen platform supports them.
- **FAQ candidates:** Do I need new software? Can customers still message on Instagram? Can I take deposits? What happens when I miss a call? Who owns the customer data?
- **Internal links:** homepage area 02, website page, marketing page (reactivation), contact.
- **CTA:** "Talk about your booking setup" to `/contact?topic=Booking%20Systems`.
- **Schema:** `Service` (provider = Organization `@id`, no `areaServed`), `BreadcrumbList`.
- **Evidence needed:** owner confirms which tools OperantScale has hands-on experience with before any is named. Precision Toronto material is on hold (owner, Phase 8).
- **Confidence:** medium (small volume, strong fit with prospect objections).

### 2. Website design for detailing businesses (P1)

- **URL:** `/services/website-design-for-detailers`
- **Primary:** car detailing website design, auto detailing website design, detailing website design, website for detailing business (US estimates 10 to 20 each). **Secondary:** auto detailing web design, detailing website development. **Avoid as targets:** "auto detailing website", "car detailing website", "mobile detailing website" (mostly consumer SERPs, checked 2026-12-19); use them only as natural wording.
- **Intent:** commercial. **Segment:** detailers relying on Instagram/Facebook with no site or a template site; studios selling ceramic coating, PPF and paint correction who need to explain packages.
- **Unique purpose:** a detailing website as the place where social and Google visitors understand packages and request a booking, not a brochure.
- **Title:** Website Design for Auto Detailing Businesses | OperantScale
- **Meta description (Phase 8 draft):** Websites for detailing businesses that explain your services, show your work and make enquiries and bookings easy, on any phone. Built by OperantScale.
- **H1 (Phase 8 draft):** Website design for auto detailing businesses
- **Sections:** answer-first intro · why "just Instagram" stops working (no service pages to find on Google, price questions in DMs, no booking path) · what a detailing site needs (service and package pages, before-and-after galleries, service areas, quote or booking path, reviews pulled from real sources, fast mobile pages) · template builder vs custom (fair comparison, when a builder is enough) · what we build and what you own (ownership policy; CMS or editing interface stated per proposal) · FAQ · CTA. No project example until Precision Toronto is cleared.
- **FAQ candidates:** Do I need a website if I'm busy from Instagram? Can I update it myself? Who owns the domain and site? Can you connect my booking tool?
- **Internal links:** booking page, Google visibility page, homepage area 01.
- **CTA:** "Talk about your website" to `/contact?topic=Website%20%26%20Online%20Presence`.
- **Schema:** `Service`, `BreadcrumbList`.
- **Confidence:** medium-high.

### 3. Google visibility for detailing businesses (live, see the inventory; the brief below is the original plan)

- **URL:** `/services/google-visibility-for-detailers`
- **Primary:** auto detailing seo (40 US). **Secondary:** car detailing seo, seo for detailers, Google Business Profile for detailers.
- **Intent:** commercial. **Segment:** established studios and coating specialists with a site but weak Maps presence.
- **Unique purpose:** plain explanation of how detailers get found (Business Profile, service pages per service and area, reviews, consistent business details) with honest timelines; no ranking promises.
- **Title:** Google Business Profile & Local SEO for Auto Detailers | OperantScale
- **H1:** Get found by people searching for the details you do.
- **Sections:** intro · how local search works for a detailer (Maps vs organic vs AI answers) · what we do (Business Profile setup and posting, service and area pages, review requests tied to bookings, citations, Search Console setup) · what we do not promise · FAQ · CTA.
- **CTA:** "Discuss Your Google Visibility" to `/contact?topic=SEO+%26+Google+Visibility`.
- **Confidence:** medium-low (crowded agency SERP; page mainly serves prospects already talking to us).

### 4. Marketing for detailing businesses (P2)

- **URL:** `/services/marketing-for-detailers`
- **Primary:** car detailing marketing (90 grouped US). **Secondary:** car detailing leads, auto detailing leads, google ads for car detailing, facebook ads for car detailing, detailing marketing agency.
- **Intent:** commercial / informational mix. **Segment:** businesses with capacity to fill (new studios, off-season for mobile detailers: seasonality data in `docs/growth/competitor-research.md`).
- **Unique purpose:** marketing that starts from the booking flow: campaign landing pages, Google and Meta ads, review generation and reactivation of past customers, measured by booked jobs.
- **H1:** Fill your calendar with the work you want.
- **Sections:** intro · why ads fail without follow-up · channels (Google Ads, Meta ads, campaign pages, review requests, reactivation of past customers, seasonal offers) · how we measure (booked jobs, not clicks) · FAQ · CTA.
- **CTA:** "Discuss Your Marketing" to `/contact?topic=Marketing+%26+Advertising`.
- **Confidence:** medium.

### Homepage FAQ (P1, live, PR #10)

Restore a visible FAQ on the homepage. Answers approved in principle by the owner (Phase 8) and written to the wording rules above.

## FAQ opportunities

Homepage FAQ (approved in principle, Phase 8; live since PR #10):

- Do you only work with auto detailing businesses? (Yes.)
- Do you work with businesses outside the US? (Yes, subject to operational needs, tool availability and payment support.)
- Can you work with the booking or CRM tools I already use? (Existing tools are assessed first.)
- My business runs mostly on Instagram. Where would we start? (A booking-focused website or landing page.)
- Do I own my website, accounts and customer data? (Ownership policy.)
- Can you automatically capture Instagram DMs? (Not by default; depends on tool support, permissions and setup.)
- Are there additional software or messaging fees? (Possibly; the written scope lists what is included.)
- Can I edit the website myself? (Depends on the build; the proposal states whether a CMS or editing interface is included.)
- What happens after launch? (Handover; ongoing work separate unless in scope.)
- How does a project start? (Six-step process; written scope before paid work.)
- Do you guarantee bookings, leads or rankings? (No.)

Not answered on the site yet (needs owner input): typical project timelines, how pricing is decided beyond "depends on scope", reply times.

## Guide and article opportunities

Informational topics for detailing operators, each linking to one service page. Write only after the P1 service pages exist; one well-researched guide a month at most. Demand data where known (US monthly searches, 2026-12-19).

- How to take online bookings and deposits for a mobile detailing business (booking cluster; low volume, high intent)
- Choosing booking software for a detailing business: Urable, Mobile Tech RX, QuoteIQ, Jobber and others compared factually from public information, without implying hands-on experience or support (brand terms have real volume: QuoteIQ 4,400, Urable 3,600, Mobile Tech RX 1,300)
- What a detailing website needs to turn visitors into enquiries
- Handling missed calls and slow replies without hiring staff ("missed call text back" 590, generic)
- Setting up and improving a Google Business Profile for a detailing business
- Collecting more reviews after each detail ("how to get more google reviews" 590, generic)
- Bringing past detailing customers back (reactivation)
- Later, lower priority: how to start a mobile detailing business (210) / car detailing business (880). Large but low-budget audience with strong incumbents.

### Content cluster plan (Phase 9, 2026-12-19)

Six candidate articles, evaluated. **Update 2026-12-29:** the article layout and three guides are live (see the inventory): #1 and #5 at new URLs, and Google Business Profile. The rest are not written, and each needs a check of its claims. Each links up to one service page and never targets that page's commercial phrase. Volume figures are DataForSEO US estimates (2026-12-19); "n/a" means not measured.

| #   | Working title and URL                                                                                         | Audience and intent                                      | Demand signal                                | Links to     | Evidence and owner input needed                                                                                               | Readiness                      |
| --- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1   | What a detailing website needs to turn visitors into enquiries · `/guides/detailing-website-checklist`        | Owners with an old site or Instagram only; informational | Cluster A, 10–20 per phrase                  | Website page | Can be written from public best practice; screenshots must be generic, not clients                                            | Ready to draft                 |
| 2   | How to choose booking software for a detailing business · `/guides/choosing-detailing-booking-software`       | Owners comparing tools; commercial investigation         | Brand terms (QuoteIQ 4,400, Urable 3,600)    | Booking page | Factual comparison from public vendor pages only; owner must confirm which tools they have set up before any "we use" wording | Draft after owner tools answer |
| 3   | Turning Instagram DMs into booked detailing jobs · `/guides/instagram-enquiries-to-bookings`                  | Instagram-first detailers                                | n/a                                          | Booking page | Process advice only; no platform claims beyond Meta's public features                                                         | Ready to draft                 |
| 4   | What a CRM should do for a detailing business · `/guides/detailing-crm-features`                              | Owners searching "detailing crm" (informational side)    | detailing crm 40, auto detailing crm 40      | Booking page | Feature list from public docs; avoid ranking vendors                                                                          | Ready to draft                 |
| 5   | Following up on ceramic coating and correction quotes · `/guides/quote-follow-up-for-detailers`               | Coating and PPF specialists                              | n/a                                          | Booking page | Message examples labelled as examples; owner input on tone welcome                                                            | Ready to draft                 |
| 6   | Mobile detailer setup checklist: booking, travel time, payments · `/guides/mobile-detailer-booking-checklist` | Mobile operators                                         | how to start a mobile detailing business 210 | Booking page | Deposits and payments depend on platform; no legal or tax advice                                                              | Draft after #2                 |

Each article: title under 60 characters, description under 160, one H1, a short direct answer at the top, 3–6 H2 sections, a closing link to the matching service page and `/contact?topic=…`. Publishing needs a small article route and the owner's copy approval. Start with #1 and #2 (one a month at most).

## Project and case-study opportunities

| Project                                  | Facts available                                                                                                                                                                               | Status                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Precision Toronto (precisiontoronto.com) | Website, online booking flow and admin dashboard for a mobile and drop-off detailing business in Ajax, Durham Region and the GTA, Canada (from `llms.txt`). No performance figures published. | Owner decision (Phase 8): do not create or publish the page for now. Needs confirmed facts and client permission first. |

## Requirements and approval

- Every new page: owner approves the outline, then the copy, before publish.
- Claims must be verifiable; any number or result needs a source the owner provides.
- Add each published page to `public/sitemap.xml`, `public/llms.txt`, internal links and `docs/seo/keyword-map.md`.

## Business facts still to confirm (owner)

These are kept off the site until the owner confirms them:

- Which booking, CRM, payment or messaging tools have confirmed hands-on experience (none are named until then).
- The CMS or editing approach offered for new websites.
- Any reply-time commitment for enquiries.
- Final project agreement terms (ownership, licensing, hosting, handover detail).
- How project timelines, scope and pricing are communicated.
- Founder photo and short bio for a compact founder section.
- Precision Toronto project facts and client permission.
- Search Console access or exports (indexing and query data unverified until then).
