import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ClosingCta } from "@/components/site/primitives";
import { HomeHero } from "@/components/site/home/home-hero";
import { HomeAbout } from "@/components/site/home/home-about";
import { HomeUnderstanding } from "@/components/site/home/home-understanding";
import { WhatWeBuild } from "@/components/site/home/what-we-build";
import { HomeProcess } from "@/components/site/home/home-process";
import { HOME_FAQS, HomeFaq } from "@/components/site/home/home-faq";
import {
  ORGANIZATION_ID,
  WEBSITE_ID,
  getCanonicalUrl,
  jsonLd,
  pageHead,
  siteConfig,
} from "@/lib/seo";

// Brand-led on purpose: the service pages own the "website design" and "booking/CRM" phrases (docs/seo/keyword-map.md).
const TITLE = "Digital Agency for Auto Detailing Businesses | OperantScale";
const DESCRIPTION =
  "OperantScale helps auto detailing businesses get found, chosen and booked, with websites, online booking, CRM and follow-up, and marketing built for detailers.";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead({ title: TITLE, description: DESCRIPTION, path: "/" }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: getCanonicalUrl("/"),
        name: siteConfig.companyName,
        alternateName: siteConfig.alternateName,
        description: DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      }),
      // Mirrors the visible FAQ section word for word. Not expected to earn a rich result.
      jsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${getCanonicalUrl("/")}#faq`,
        mainEntity: HOME_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }),
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <HomeHero />
        <HomeAbout />
        <HomeUnderstanding />
        <WhatWeBuild />
        <HomeProcess />
        <HomeFaq />
        <ClosingCta location="home_final" />
      </main>
      <SiteFooter />
    </>
  );
}
