# Brand

Source of truth for how OperantScale looks and sounds on the website. Values below are verified against `src/styles.css` and site copy unless marked otherwise.

## Positioning

Helping auto detailing businesses get discovered, booked and remembered through better digital experiences and smarter business systems.

- Works **only** with auto detailing businesses: independent and mobile detailers, detailing studios, ceramic coating and paint correction specialists.
- Homepage headline: "Get found. Get booked. Keep your detailing business organised."
- Four services (from `src/lib/site.ts`): **Website & Online Presence**, **Booking & Customer CRM**, **Follow-ups & Customer Retention**, **Google Business Profile & Local SEO**. The homepage shows them as services beyond the trial, never as part of it.
- International market. Not a generic AI automation agency. No published pricing.

## Audience

Detailing business owners and operators at different stages: setting up a new business, running an established one that wants smoother booking and admin, or a busy one that wants a better customer experience and more visibility. Their problems: weak online presence, manual scheduling, missed calls and enquiries, inconsistent follow-up, scattered customer records, poor search visibility.

## Voice

- Plain, direct, practical. Speak about outcomes for the business and its customers (found, chosen, booked, coming back).
- Confident but modest: no exaggerated promises, no fake statistics, testimonials or case-study results.
- Specific to detailing (packages, ceramic coating, quotes, reminders, vehicles), not generic agency language.
- Headings are sentence case. The main CTA is the free trial: "Start Free Trial" in the header, "Start your 7-day free trial" elsewhere. Service pages and guides use a service-specific label ("Discuss your website"). All of them open the one form at `/free-trial`. Describe the trial only as in `src/lib/free-trial.ts`.
- Honest process language, e.g. the contact page: "If it's a fit, a written scope follows. If it isn't, we'll say so."

## Color

| Token                                           | Hex     | Use                                            |
| ----------------------------------------------- | ------- | ---------------------------------------------- |
| `--brand-warm-white` / `background`             | #FAF9F7 | Page background                                |
| `--brand-navy` / `foreground`, `primary`, `ink` | #05162A | Text, primary buttons, dark panels             |
| `--frame` / `frame`                             | #05162A | Device bezels, announcement bar (same as navy) |
| `--brand-blue` / `accent`, `ring`               | #0066FF | Accent, focus ring, arrow dots, highlights     |
| `--brand-blue-soft` / `ink-accent`              | #6B9DF5 | Accent on dark panels, soft washes             |
| `--brand-border` / `border`                     | #C8D2DE | Borders and dividers                           |
| `--brand-muted` / `muted-foreground`            | #53657A | Secondary text                                 |
| `surface`                                       | #F2F1EE | Subtle surface                                 |
| `line`                                          | #DDE3EA | Light rules                                    |
| `card`                                          | #FFFFFF | Cards                                          |
| `destructive`                                   | #B42318 | Errors                                         |

Use semantic tokens (`bg-background`, `text-foreground`, `text-accent`, `border-border`) rather than raw hex in components.

## Typography

- **General Sans** (Fontshare, ITF Free Font License), self-hosted in `public/fonts`, `font-display: swap`. Weights 300, 400, 500, 600.
- Weight roles: 600 hero, page and closing headlines; 500 section headings, titles, navigation, buttons and labels; 400 body; 300 selective editorial emphasis.
- Page titles: `type-hero` on the homepage and `/free-trial` (36 to 60px), `type-page` on every other page (34 to 52px).
- Type utilities in `src/styles.css`: `type-hero`, `type-page`, `type-section`, `type-title`, `type-statement`, `type-lead`, `type-soft`, `display-lg`, `display-md`.
- `lede` for intro paragraphs (muted, 1.65 line height).
- `eyebrow` and `tech-label`: sentence case, weight 500.
- Tight negative tracking on large headings.

## Layout and shape

- `page-container`: max width 84rem with fluid gutter (1.25–3rem). `section-space`: fluid vertical rhythm (3.25–7rem).
- 12-column grids, asymmetric splits (for example 5/7), generous whitespace, hairline borders between sections.
- Base radius 0.375rem. Buttons are pills (`rounded-full`), the established button style. Dark CTA panel uses 1.25rem radius.
- One shadow only (`frame-shadow`), reserved for browser and phone mockups.

## Motion

- Tokens: `--ease-out`, `--ease-in-out`, `--ease-standard`, `--ease-pop`; durations 120 / 180 / 300 / 650 / 900 ms.
- Patterns in use: fade-in on scroll (`useRevealState`), a short upward move in the hero that never hides the headline, arrow swap on buttons. No looping or autoplaying motion on marketing pages.
- `dot-grid`: one quiet dotted texture, homepage hero only, fading out at the edges.
- Rules: every animation honors `prefers-reduced-motion`; content is visible in server HTML without JS; motion should explain or guide, not decorate.

## UI and UX rules

- One primary action per view (navy pill with blue arrow dot). Secondary actions use outline buttons or `TextLink`.
- Inner pages show `Breadcrumbs` and pair them with `BreadcrumbList` schema.
- Every page ends with one clear next step to `/free-trial` (`ClosingCta`). Exception: `/free-trial` holds the form, followed by its questions and a link to the demo.
- One form on the site. Never add a second one; add a field or an interest to it instead.
- Form fields use `--field` and `--field-border` (at least 3:1 against the card). Hover colours are `--primary-hover` and `--accent-hover`.
- Visible labels on form fields, inline errors plus an error summary, focus states on all interactive elements.
- Mobile-first; test at small widths before calling a layout done.

## Anti-patterns to avoid

Generic AI-agency templates, excessive gradients and glow, unnecessary floating cards, heavy glassmorphism, excessive border radius on containers, decorative animation without purpose, 3D elements, crowded layouts, stock-looking illustrations, repetitive section layouts, fake proof (stats, logos, testimonials).
