export const siteConfig = {
  companyName: "OperantScale",
  /** The spaced spelling people may search for. Structured data only: always write OperantScale. */
  alternateName: "Operant Scale",
  domain: "https://operantscale.com",
  email: "sabeeh@operantscale.com",
  /** Social platforms do not render SVG share images, so this must stay a PNG or JPEG. */
  ogImage: "/og-image.png",
  ogImageType: "image/png",
  ogImageAlt: "OperantScale: websites, online booking and marketing for auto detailing businesses",
  logo: "/operantscale-logo.png",
  social: {
    instagram: "https://www.instagram.com/operantscale/",
    facebook: "https://www.facebook.com/operantscale",
  },
} as const;

export const defaultPageTitle = "Websites, Booking & Marketing for Auto Detailers | OperantScale";
export const defaultPageDescription =
  "OperantScale designs websites, online booking, lead follow-up and marketing for auto detailing businesses.";

/** Plain description of the business, used in structured data (no call to action). */
export const organizationDescription =
  "OperantScale is a digital agency that works only with auto detailing businesses. It builds websites, online booking and quote systems, customer and vehicle records and follow-up systems, and provides local SEO.";

export const ORGANIZATION_ID = `${siteConfig.domain}/#organization`;
export const WEBSITE_ID = `${siteConfig.domain}/#website`;

export function getCanonicalUrl(path = "/") {
  return new URL(path, siteConfig.domain).toString();
}

export function getAbsoluteImageUrl(path: string = siteConfig.ogImage) {
  return new URL(path, siteConfig.domain).toString();
}

/** Open Graph and X image tags shared by every page. */
export function getShareImageMeta(alt: string = siteConfig.ogImageAlt) {
  const image = getAbsoluteImageUrl();
  return [
    { property: "og:image", content: image },
    { property: "og:image:type", content: siteConfig.ogImageType },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: alt },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: alt },
  ];
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.companyName,
    alternateName: siteConfig.alternateName,
    url: getCanonicalUrl("/"),
    email: siteConfig.email,
    description: organizationDescription,
    logo: {
      "@type": "ImageObject",
      url: getAbsoluteImageUrl(siteConfig.logo),
      width: 863,
      height: 289,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: siteConfig.email,
      url: getCanonicalUrl("/contact"),
      availableLanguage: "English",
    },
    sameAs: [siteConfig.social.instagram, siteConfig.social.facebook],
  };
}

type HeadInput = { title: string; description: string; path: string; imageAlt?: string };

/** Title, description, canonical, Open Graph and X tags for one page. */
export function pageHead({ title, description, path, imageAlt }: HeadInput) {
  const url = getCanonicalUrl(path);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      ...getShareImageMeta(imageAlt),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/** BreadcrumbList for an inner page. Home is added automatically. */
export function getBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  };
}

/** A JSON-LD script entry for a route head. */
export function jsonLd(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data) };
}
