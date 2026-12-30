# Keyword map

Maps search topics to pages so each topic has one home and pages do not compete. Research date: **2026-12-19** (SERPs for five more phrases checked in Phase 8 the same day).

## Sources and how to read the numbers

- **Volume:** Google Ads average monthly searches (last 12 months) via DataForSEO `keywords/search-volume`, pulled 2026-12-19 for the US (2840), UK (2826), Canada (2124) and Australia (2036), English. Google Ads rounds low volumes into buckets (10, 20, 30, ...) and groups close variants (for example "auto detailing software", "car detailing software" and "mobile detailing software" all return 110). Treat each number as an order of magnitude, not a count. "n/a" means Google Ads returned no data, which usually means very low volume.
- **CPC:** Google Ads suggested bid in USD. It is an advertising bid indicator: a high CPC (for example "website for detailing business" at 58.54) suggests advertisers value the click. It is not proof of demand or of customer conversion.
- **All volumes are third-party estimates**, not guaranteed demand.
- **SERP:** live Google desktop top 10 via DataForSEO `serp/google-organic`, 2026-12-19. Raw notes: see "SERP findings" below.
- **Keyword difficulty:** not pulled for these terms (DataForSEO Labs returned no difficulty for most low-volume B2B phrases). Not estimated.
- **Search Console:** not connected; no query data for operantscale.com exists in this file.
- DataForSEO `domains/ranked-keywords` for `operantscale.com` (US) detected **zero ranked keywords** at its 2026-12-19 snapshot. This is a third-party estimate; it does not mean Search Console shows zero impressions or zero indexed pages (unverified until Search Console is connected).

Status legend: **Hypothesis** (idea, not checked) · **SERP-validated** (live SERP shows the intent we want) · **Data-validated** (volume source checked, see numbers) · **Assigned** (mapped to a live or approved page) · **Rejected** (wrong intent).

## Headline findings

1. **B2B demand is small.** The commercial phrases we care about each have 10 to 110 US searches a month; UK, Canada and Australia are 0 to 30 each. Organic search can bring a handful of qualified visits a month per topic, not a flood. SEO is a long-term credibility and inbound channel here, not the main lead source in the first 90 days.
2. **Several obvious phrases are consumer intent.** "auto detailing website" (390 US) returns Yelp and local detailers, not agencies. Do not target it.
3. **The larger B2B-adjacent demand is informational**: "how to start a car detailing business" (880 US), "car detailing business plan" (480 US), "how to start a mobile detailing business" (210 US). These are aspiring or new owners, mostly low budget; useful for authority, weak for direct sales.
4. **Software brand searches are large** (QuoteIQ 4,400, Urable 3,600, Mobile Tech RX 1,300, OrbisX 480 in the US). People already using or evaluating these tools are a realistic audience for "connect and set up your tools" content, without claiming to be software.
5. **Specialist agencies already own "auto detailing seo" and "auto detailing marketing"** SERPs (Detailers Roadmap, Grounded Group, Detailing Growth and others). Ranking there is possible but slow.

## Clusters, intent and target page

Volumes: US / UK / CA / AU. "-" means not queried for that market.

### Cluster A: Websites for detailing businesses (B2B commercial)

| Keyword                                                           | Volume US / UK / CA / AU | CPC US | Intent (SERP)                                                                                                 | Status                                         | Target                                   |
| ----------------------------------------------------------------- | ------------------------ | ------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------- |
| car detailing website design                                      | 20 / 10 / 10 / 10        | 3.63   | B2B: builders, templates, agency examples (UK SERP: webfactory.co.uk, Webflow, design.com)                    | SERP-validated, data-validated                 | `/services/website-design-for-detailers` |
| auto detailing website design                                     | 20 / 0 / 10 / 10         | 9.38   | B2B                                                                                                           | Data-validated                                 | same                                     |
| detailing website design                                          | 10 / 10 / - / -          | 5.94   | B2B                                                                                                           | Data-validated                                 | same                                     |
| auto detailing web design                                         | 10 / - / - / -           | 9.36   | B2B                                                                                                           | Data-validated                                 | same                                     |
| website for detailing business                                    | 10 / - / - / -           | 58.54  | B2B                                                                                                           | Data-validated                                 | same                                     |
| detailing website builder                                         | 20 / - / - / -           | 26.74  | B2B DIY (builders)                                                                                            | Data-validated; secondary                      | same (comparison section)                |
| car detailing website template                                    | 110 / - / - / -          | 3.74   | DIY template seekers                                                                                          | Hypothesis (low fit)                           | Not targeted; possible guide later       |
| mobile detailing website                                          | 90 / 10 / 10 / 10        | 2.02   | **Consumer** (Yelp x6, local mobile detailers; two B2B results at #8 and #10), checked Phase 8                | **Rejected as a target**; natural wording only | none                                     |
| car detailing website                                             | 210 / 30 / 30 / 20       | 4.42   | **Mostly consumer** (Yelp, local detailers, directories; one design-inspiration page at #10), checked Phase 8 | **Rejected as a target**; natural wording only | none                                     |
| auto detailing website                                            | 390                      | 3.41   | **Consumer** (Yelp, local detailers)                                                                          | **Rejected**                                   | none                                     |
| website design for auto detailers, ceramic coating website design | n/a                      | -      | -                                                                                                             | No data                                        | Use as natural wording only              |

### Cluster B: Booking, CRM, lead follow-up (B2B commercial, software-dominated SERPs)

| Keyword                                                                                        | Volume US / UK / CA / AU     | CPC US       | Intent (SERP)                                                                                                                                                           | Status                  | Target                                                                           |
| ---------------------------------------------------------------------------------------------- | ---------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------- |
| auto / car / mobile detailing software                                                         | 110 (grouped) / 10 / 20 / 10 | 13.22        | Software vendors and "best X 2026" lists (motionops, anolla, servicepro, rinsehq)                                                                                       | SERP-validated          | `/services/booking-and-follow-up-for-detailers` (secondary; we are not software) |
| detailing crm                                                                                  | 40 / 10 / 10 / 10            | 113.62       | Vendors (fieldd, urable, quoteiq, autodetailcrm), Detailers Roadmap guide, Reddit, local pack                                                                           | SERP-validated          | same                                                                             |
| auto detailing crm                                                                             | 40                           | 9.03         | as above                                                                                                                                                                | Data-validated          | same                                                                             |
| car detailing crm, mobile detailing crm                                                        | 20 each                      | 16.80 / 7.14 | as above                                                                                                                                                                | Data-validated          | same                                                                             |
| detailing business software                                                                    | 50                           | -            | B2B: vendors and "best software 2026" lists (service-booker, schedulingkit, roxohub, bellafsm) + AI Overview, checked Phase 8                                           | SERP-validated          | same                                                                             |
| auto detailing booking software, car detailing booking system                                  | 10 each                      | 4.24 / 32.99 | B2B: vendor pages and listicles (schedulingkit, roxohub, urable, solvex.dev "booking, CRM and setup") + AI Overview, checked Phase 8 for "car detailing booking system" | SERP-validated          | same (primary wording)                                                           |
| mobile detailing booking                                                                       | n/a                          | -            | **Consumer** (local pack, Yelp x7), checked Phase 8                                                                                                                     | **Rejected**            | none                                                                             |
| auto / mobile detailing app                                                                    | 260 (grouped)                | 5.99         | Likely app stores and vendors                                                                                                                                           | Hypothesis (low fit)    | Not targeted                                                                     |
| missed call text back                                                                          | 590                          | 19.08        | Generic SMB tools, not detailing                                                                                                                                        | Data-validated, generic | Section on the booking page; guide later                                         |
| detailing booking software, crm for detailers, car detailing deposit, car detailing quote form | n/a                          | -            | -                                                                                                                                                                       | No data                 | Natural wording only                                                             |

### Cluster C: Google visibility and local SEO for detailers (B2B commercial, agency SERP)

| Keyword                                                                     | Volume US / UK / CA / AU | CPC US | Intent (SERP)                                                                                                                    | Status         | Target                                      |
| --------------------------------------------------------------------------- | ------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------- |
| auto detailing seo                                                          | 40                       | -      | Specialist agencies (Detailers Roadmap #1, Detailing Growth, liondetailingseo, autodetailingseo, clicksgeek, Detailers Movement) | SERP-validated | `/services/google-visibility-for-detailers` |
| car detailing seo                                                           | 10 / 10 / 0 / 10         | -      | as above                                                                                                                         | Data-validated | same                                        |
| seo for detailers                                                           | 10                       | -      | as above                                                                                                                         | Data-validated | same                                        |
| google business profile for detailing business, local seo for car detailing | n/a                      | -      | Forums and agencies (Firecrawl search)                                                                                           | No data        | Natural wording                             |

### Cluster D: Marketing, ads and leads for detailing businesses (B2B, mostly informational)

| Keyword                                  | Volume US / UK / CA / AU    | CPC US       | Intent (SERP)                                                                                       | Status         | Target                              |
| ---------------------------------------- | --------------------------- | ------------ | --------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------- |
| auto / car / mobile detailing marketing  | 90 (grouped) / 10 / 10 / 10 | 33.50        | B2B guides and agency blogs (brilliatech, Grounded Group x3, miocommerce, detailking) + AI Overview | SERP-validated | `/services/marketing-for-detailers` |
| car detailing leads                      | 70                          | 34.06        | YouTube-heavy, Detailers Roadmap #3, lead-gen vendors                                               | SERP-validated | same                                |
| auto detailing leads                     | 30                          | 40.24        | as above                                                                                            | Data-validated | same                                |
| auto / car detailing marketing agency    | 20 each                     | 5.02 / 13.46 | Not checked; assumed agencies                                                                       | Data-validated | same                                |
| google ads for car detailing             | 20                          | 29.51        | Not checked                                                                                         | Data-validated | same (section)                      |
| facebook ads for car detailing           | 30                          | -            | Not checked                                                                                         | Data-validated | same (section)                      |
| how to get car detailing clients         | 20                          | -            | Not checked                                                                                         | Data-validated | Guide                               |
| how to market a (car) detailing business | 10                          | 56.33        | Not checked                                                                                         | Data-validated | Guide                               |

### Cluster E: Starting and running a detailing business (informational, top of funnel)

| Keyword                                   | Volume US / UK / CA / AU          | Intent (SERP)                                                             | Status         | Target                                                             |
| ----------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------ |
| how to start a car detailing business     | 880 / 70 / 90 / 70                | Publishers and vendors (menubly, bookingkoala, carwash.com) + AI Overview | SERP-validated | Later guide, low priority (low budget audience, strong incumbents) |
| car detailing business plan               | 480                               | Not checked                                                               | Data-validated | Not planned                                                        |
| how to start a mobile detailing business  | 210 / - / 10 / 10                 | Not checked                                                               | Data-validated | Possible guide later                                               |
| how to start a car valeting business (UK) | 30                                | Not checked                                                               | Data-validated | UK variant if UK guide is written                                  |
| car / mobile / detailing business         | 3,600 (grouped) / 260 / 390 / 260 | Mixed, not checked                                                        | Hypothesis     | Not targeted                                                       |

### Brand and tool terms (navigational, not ours to rank for)

QuoteIQ 4,400 · Urable 3,600 · Mobile Tech RX 1,300 · OrbisX 480 · Detailers Roadmap 390 · DetailBookie 20 (US). Jobber 201,000 and Housecall Pro 74,000 are general field-service tools. Use: an honest guide on choosing and setting up booking software for a detailing business, naming tools factually. No "vs" pages claiming superiority, because OperantScale does not sell software.

### Consumer intent (do not target)

car detailing near me 368,000 US / 12,100 UK / 40,500 CA / 22,200 AU · mobile detailing near me 60,500 US · mobile valeting near me 5,400 UK · auto detailing website 390 US (consumer SERP).

## SERP findings (2026-12-19, Google US desktop unless noted)

- **auto detailing website:** consumer (Cool Auto Detail, Yelp x4, fieldd directory, product shops). Rejected.
- **auto detailing marketing:** AI Overview, then B2B guides from agencies and suppliers. People Also Ask present.
- **detailing crm:** vendors plus a Reddit thread, a local pack and Detailers Roadmap's CRM guide at #6.
- **car detailing software:** AI Overview, vendor pages and "best software 2026" listicles.
- **how to start a car detailing business:** AI Overview, publishers and booking-software vendors.
- **car detailing leads:** YouTube results dominate, Detailers Roadmap #3.
- **auto detailing seo:** AI Overview, knowledge graph, Google reviews block; niche SEO agencies fill the top 8.
- **car detailing website, mobile detailing website (Phase 8):** consumer results dominate (Yelp, local detailers). Owners looking for a website use "design" wording; the website page targets the "website design" phrases only.
- **detailing business software, car detailing booking system (Phase 8):** vendors and listicles plus an AI Overview. One small vendor (solvex.dev) sells "booking, CRM and setup", close to our angle.
- **mobile detailing booking (Phase 8):** consumer local pack. Rejected.
- People Also Ask on these five SERPs is mostly consumer price and tipping questions; the B2B ones are "What is the best app for booking detailing appointments?" and "What do professional car detailers use?".
- **car detailing website design (UK):** webfactory.co.uk vehicle-care examples, a valeting company guide, Pinterest, builders (BrandCrowd, Webflow, design.com).

## Cannibalization rules

- One primary cluster per page. The homepage stays broad and brand-led ("digital partner for auto detailing businesses").
- Service pages own clusters A to D. Guides target informational questions and link to one service page; they never target the service page's commercial phrase.
- Before adding a page, check this map for an existing owner of the topic.

## Page ownership (Phase 9, 2026-12-19)

| Page                                            | Owns                                                                                                | Must not target                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `/`                                             | Brand ("OperantScale"), "digital agency for auto detailing businesses"                              | The A and B commercial phrases                           |
| `/services/website-design-for-detailers`        | Cluster A                                                                                           | Consumer "car detailing website" phrases                 |
| `/services/booking-and-follow-up-for-detailers` | Cluster B                                                                                           | Software brand names as targets                          |
| `/services/customer-follow-up-for-detailers`    | Quote follow-up and customer retention (not researched yet)                                         | Booking and CRM terms, which stay on the booking page    |
| `/free-trial`                                   | The offer: free website, booking system and CRM trial for detailing businesses (not researched yet) | The A and B commercial phrases without "free" or "trial" |
| `/services/google-visibility-for-detailers`     | Cluster C: local SEO and Google Business Profile for detailers                                      | "Detailing near me" and other consumer phrases           |
| `/guides/*`                                     | One question each: website contents, following up on quotes, setting up a Business Profile          | The commercial phrase of the service page each links to  |
| Cluster D                                       | No page                                                                                             | -                                                        |

The homepage title change in PR #15 removes the overlap between `/` and the two service pages.

### Should the Google visibility and marketing pages be built now?

Rule (owner brief, Phase 9): build only if (1) the intent is distinct, (2) OperantScale can deliver the service accurately, and (3) the page adds unique value.

| Page                                        | 1. Distinct intent           | 2. Deliverable as described                                                                             | 3. Unique value                                              | Decision  |
| ------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------- |
| `/services/google-visibility-for-detailers` | Yes (cluster C, agency SERP) | **Unconfirmed**: no owner confirmation of hands-on GBP and local SEO work, or how results are explained | Possible (honest, no ranking promises) but needs owner facts | Not built |
| `/services/marketing-for-detailers`         | Yes (cluster D)              | **Unconfirmed**: no owner confirmation of ad account management experience, budgets policy or reporting | Possible, tied to the booking flow                           | Not built |

Both stay planned. They are built when the owner confirms what is delivered in practice and approves copy.

## Next research steps

1. Connect Search Console and record actual queries and impressions here (the only source that shows what Google already associates with the site).
2. Check the SERPs not yet checked: "google ads for car detailing", "auto detailing website design" (US).
3. Re-pull volumes every 6 months; record date and source.
