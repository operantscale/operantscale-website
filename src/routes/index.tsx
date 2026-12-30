import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ClosingCta } from "@/components/site/primitives";
import { TrialIncluded, TrialSteps } from "@/components/site/trial";
import { HOME_FAQS, HomeFaq } from "@/components/site/home/home-faq";
import { HomeHero } from "@/components/site/home/home-hero";
import { HomeServices } from "@/components/site/home/home-services";
import { HomeWorkflow } from "@/components/site/home/home-workflow";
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
  "Websites, online booking, CRM, follow-ups and local SEO for auto detailing businesses. Try a landing page, booking and basic CRM free for 7 days.";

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
        <HomeWorkflow />
        <TrialIncluded />
        <TrialSteps />
        <HomeServices />
        <HomeFaq />
        <ClosingCta
          title="See it working for your own business."
          body="Your landing page, online booking and basic CRM, free for seven days once your setup is ready. No payment details needed."
          location="home_final"
        />
      </main>
      <SiteFooter />
    </>
  );
}
