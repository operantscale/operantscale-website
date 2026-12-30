import {
  ORGANIZATION_ID,
  getAbsoluteImageUrl,
  getBreadcrumbSchema,
  getCanonicalUrl,
  jsonLd,
  pageHead,
} from "@/lib/seo";

/** The guides under /guides. The index page, the footer and each guide's head read from here. */

export type GuidePath =
  | "/guides/what-an-auto-detailing-website-should-include"
  | "/guides/follow-up-on-detailing-quotes"
  | "/guides/google-business-profile-for-detailers";

export type Guide = {
  path: GuidePath;
  /** The H1 and the link text everywhere. */
  title: string;
  /** Subject, shown above the title. */
  topic: string;
  /** What it answers, for the index page. */
  covers: readonly string[];
  /** Breadcrumb label. */
  crumb: string;
  /** Under 160 characters: the meta description and the summary on the index page. */
  description: string;
  /** ISO dates. Change `updated` only when the content really changes. */
  published: string;
  updated: string;
};

export const WEBSITE_GUIDE: Guide = {
  path: "/guides/what-an-auto-detailing-website-should-include",
  title: "What an auto detailing website should include",
  topic: "Website",
  covers: ["Pages and packages", "Photos and trust", "Quote and booking forms", "A checklist"],
  crumb: "Website contents",
  description:
    "The pages, package details, photos and booking form an auto detailing website needs, for mobile detailers and studios, with a checklist to review your own.",
  published: "2026-12-29",
  updated: "2026-12-29",
};

export const FOLLOW_UP_GUIDE: Guide = {
  path: "/guides/follow-up-on-detailing-quotes",
  title: "How to follow up on detailing quotes",
  topic: "Quotes and follow-ups",
  covers: ["When to write", "Example messages", "When to stop", "Messaging rules"],
  crumb: "Quote follow-ups",
  description:
    "When to follow up on a detailing quote, what to say and when to stop. Includes example messages, ceramic coating quotes and what to keep track of.",
  published: "2026-12-29",
  updated: "2026-12-29",
};

export const PROFILE_GUIDE: Guide = {
  path: "/guides/google-business-profile-for-detailers",
  title: "Google Business Profile for auto detailers",
  topic: "Local SEO",
  covers: ["Address or service area", "Categories and services", "Reviews", "Common mistakes"],
  crumb: "Google Business Profile",
  description:
    "How to set up a Google Business Profile for a mobile detailer or studio: address or service area, categories, services, photos, reviews and common mistakes.",
  published: "2026-12-29",
  updated: "2026-12-29",
};

export const GUIDES: readonly Guide[] = [WEBSITE_GUIDE, FOLLOW_UP_GUIDE, PROFILE_GUIDE];

/** "29 December 2026": day and month order is clear in every market. */
export function formatGuideDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

/** Title, description, canonical, Article and BreadcrumbList for a guide. */
export function guideHead(guide: Guide) {
  const url = getCanonicalUrl(guide.path);
  return {
    ...pageHead({
      title: `${guide.title} | OperantScale`,
      description: guide.description,
      path: guide.path,
    }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.title,
        description: guide.description,
        image: getAbsoluteImageUrl(),
        datePublished: guide.published,
        dateModified: guide.updated,
        mainEntityOfPage: url,
        author: { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
        inLanguage: "en",
      }),
      jsonLd(
        getBreadcrumbSchema([
          { name: "Guides", path: "/guides" },
          { name: guide.crumb, path: guide.path },
        ]),
      ),
    ],
  };
}
