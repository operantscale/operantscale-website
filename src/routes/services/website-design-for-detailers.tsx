import { createFileRoute } from "@tanstack/react-router";
import { Images, LayoutList, Smartphone } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import { ServicePage, serviceSchemas } from "@/components/site/service-page";
import { WebsiteExample, WebsiteHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: website. No promise of visual editing for every site, no rankings, timelines or
 * results. The example is illustrative, not a client's website.
 */

const PATH = "/services/website-design-for-detailers";
const NAME = "Website Design for Auto Detailing Businesses";
const DESCRIPTION =
  "Professional websites for auto detailing businesses: clear service pages and packages, a gallery of your work, and an easy way for customers to request a quote.";
const CRUMB = "Website & Online Presence";

const FAQS = [
  {
    question: "Can you redesign my existing detailing website?",
    answer:
      "Yes. We review what's there, keep what works, and set out in a written scope what we would change or rebuild.",
  },
  {
    question: "Can customers request quotes through the website?",
    answer:
      "Yes. We can add a form that asks for the service, the vehicle and photos, so you have what you need before you price the work.",
  },
  {
    question: "Can I update the website myself?",
    answer:
      "It depends on how the site is built. Your proposal states whether an editing tool is included and what you'll be able to change yourself.",
  },
] as const;

export const Route = createFileRoute("/services/website-design-for-detailers")({
  head: () => ({
    ...pageHead({ title: `${NAME} | OperantScale`, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: NAME,
      serviceType: "Website design and development",
      description: DESCRIPTION,
      crumb: CRUMB,
      faqs: FAQS,
    }),
  }),
  component: WebsitePage,
});

function WebsitePage() {
  return (
    <ServicePage
      crumb={CRUMB}
      eyebrow="Website & Online Presence"
      title="A detailing website that makes it easy to choose your services."
      intro="Show your work, explain your packages and give customers a clear way to enquire or request a quote. We build professional websites around your detailing business and how customers choose your services."
      cta="Discuss Your Website"
      secondary={{ label: "View Website Example", to: PATH, hash: "example" }}
      topic="Website & Online Presence"
      location="service_website"
      visual={<WebsiteHeroVisual />}
      included={[
        {
          Icon: LayoutList,
          title: "Service pages and packages",
          body: (
            <>
              Present your detailing services, packages, inclusions and starting prices clearly,
              with the option to add{" "}
              <InlineLink to="/services/booking-and-follow-up-for-detailers">
                online booking and quote requests
              </InlineLink>
              .
            </>
          ),
        },
        {
          Icon: Images,
          title: "Work gallery and business information",
          body: "Show finished vehicles, real work, service areas, contact information and relevant business details.",
        },
        {
          Icon: Smartphone,
          title: "Mobile-friendly design and local visibility",
          body: "Make your website easy to use on phones and give search engines clear information about your services and service areas.",
        },
      ]}
      example={{
        title: "See how the pages work together.",
        body: "An example of how your detailing website could look and work. Yours is designed around your own brand, services and photos.",
        visual: <WebsiteExample />,
      }}
      faqTitle="Questions about your website"
      faqs={FAQS}
      closing={{
        title: "Let's talk about your website.",
        body: "Show us your current website or Instagram page. We'll review it and discuss what could work better for your detailing business.",
      }}
    />
  );
}
