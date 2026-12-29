# Brand

Source of truth for how OperantScale looks and sounds on the website. Values below are verified against `src/styles.css` and site copy unless marked otherwise.

## Positioning

Helping auto detailing businesses get discovered, booked and remembered through better digital experiences and smarter business systems.

- Works **only** with auto detailing businesses: independent and mobile detailers, detailing studios, ceramic coating and paint correction specialists.
- Three solution areas (from `src/lib/site.ts`): **Storefront**, **Booking & Intake**, **Retention & Follow-Up**.
- International market. Not a generic AI automation agency. No published pricing.

## Audience

Detailing business owners and operators at different stages: setting up a new business, running an established one that wants smoother booking and admin, or a busy one that wants a better customer experience and more visibility. Their problems: weak online presence, manual scheduling, missed calls and enquiries, inconsistent follow-up, scattered customer records, poor search visibility.

## Voice

- Plain, direct, practical. Speak about outcomes for the business and its customers (found, chosen, booked, coming back).
- Confident but modest: no exaggerated promises, no fake statistics, testimonials or case-study results.
- Specific to detailing (packages, ceramic coating, quotes, reminders, vehicles), not generic agency language.
- Headings are sentence case. The main site-wide CTA is the free trial: "Start Free Trial" below the phone header and in the phone menu (the header itself has no button), "Apply for Your Free Trial" elsewhere, both to `/free-trial`. The contact CTA is "Request a Booking Audit"; only /services/* pages use service-specific labels. Describe the trial only as in `src/lib/free-trial.ts`.
- Honest process language, e.g. the contact page: "If it's a fit, a written scope follows. If it isn't, we'll say so."

## Color

| Token                                           | Hex     | Use                                              |
| ----------------------------------------------- | ------- | ------------------------------------------------ |
| `--brand-warm-white` / `background`             | #FAF9F7 | Page background                                  |
| `--brand-navy` / `foreground`, `primary`, `ink` | #0B2545 | Text, primary buttons, dark panels               |
| `--frame` / `frame`                             | #05162A | Device bezels, confirmation panel, service strip |
| `--brand-blue` / `accent`, `ring`               | #0066FF | Accent, focus ring, arrow dots, highlights       |
| `--brand-blue-soft` / `ink-accent`              | #6B9DF5 | Accent on dark panels, soft washes               |
| `--brand-border` / `border`                     | #C8D2DE | Borders and dividers                             |
| `--brand-muted` / `muted-foreground`            | #53657A | Secondary text                                   |
| `surface`                                       | #F2F1EE | Subtle surface                                   |
| `line`                                          | #DDE3EA | Light rules                                      |
| `card`                                          | #FFFFFF | Cards                                            |
| `destructive`                                   | #B42318 | Errors                                           |

Use semantic tokens (`bg-background`, `text-foreground`, `text-accent`, `border-border`) rather than raw hex in components.

## Typography

- **General Sans** (Fontshare, ITF Free Font License), self-hosted in `public/fonts`, `font-display: swap`. Weights 300, 400, 500, 600.
- Weight roles: 600 hero, page and closing headlines; 500 section headings, titles, navigation, buttons and labels; 400 body; 300 selective editorial emphasis.
- Type utilities in `src/styles.css`: `type-hero`, `type-page`, `type-section`, `type-title`, `type-statement`, `type-lead`, `type-soft`, `display-lg`, `display-md`.
- `lede` for intro paragraphs (muted, 1.65 line height).
- `eyebrow` and `tech-label`: sentence case, weight 500.
- Tight negative tracking on large headings.

## Layout and shape

- `page-container`: max width 84rem with fluid gutter (1.25–3rem). `section-space`: fluid vertical rhythm (4.5–8.5rem).
- 12-column grids, asymmetric splits (for example 5/7), generous whitespace, hairline borders between sections.
- Base radius 0.375rem. Buttons are pills (`rounded-full`), the established button style. Dark CTA panel uses 1.25rem radius.
- One shadow only (`frame-shadow`), reserved for browser and phone mockups.

## Motion

- Tokens: `--ease-out`, `--ease-in-out`, `--ease-standard`, `--ease-pop`; durations 120 / 180 / 300 / 650 / 900 ms.
- Patterns in use: words lifting out of a blur (`BlurWords`), fade-in on scroll (`useRevealState`), hero load sequence, pointer spotlight on the CTA panel, arrow swap on buttons, and the service strip under the homepage hero (pauses on mouse hover, still for reduced motion).
- Rules: every animation honors `prefers-reduced-motion`; content is visible in server HTML without JS; motion should explain or guide, not decorate.

## UI and UX rules

- One primary action per view (navy pill with blue arrow dot). Secondary actions use outline buttons or `TextLink`.
- Inner pages show `Breadcrumbs` and pair them with `BreadcrumbList` schema.
- Every page ends with a clear next step to `/free-trial` or `/contact` (the homepage uses `ClosingCta`; reuse it on new marketing pages). Exception: `/free-trial` has its form on the page, so it ends with the FAQ.
- Visible labels on form fields, inline errors plus an error summary, focus states on all interactive elements.
- Mobile-first; test at small widths before calling a layout done.

## Anti-patterns to avoid

Generic AI-agency templates, excessive gradients and glow, unnecessary floating cards, heavy glassmorphism, excessive border radius on containers, decorative animation without purpose, 3D elements, crowded layouts, stock-looking illustrations, repetitive section layouts, fake proof (stats, logos, testimonials).

**Open review item:** the homepage hero uses a radial blue light behind the device, blur-in words, a looping phone sequence that ends on a confirmation page with one light sweep, and three cards that light up in step with it. Review deliberately before adding more effects (see `docs/decisions.md`).
