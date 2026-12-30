import { createFileRoute } from "@tanstack/react-router";
import { Images, LayoutList, Smartphone } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import {
  ComparisonTable,
  ServicePage,
  ServiceSection,
  serviceSchemas,
} from "@/components/site/service-page";
import { WebsiteExample, WebsiteHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: website. No promise of visual editing for every site, no rankings, timelines or
 * results. The example is illustrative, not a client's website.
 */

const PATH = "/services/website-design-for-detailers";
const NAME = "Website Design for Auto Detailing Businesses";
const DESCRIPTION =
  "Website design for auto detailing businesses: clear service pages and packages, a gallery of your own work, and an easy way for customers to request a quote.";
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
  {
    question: "Do you build websites for mobile detailers as well as studios?",
    answer:
      "Yes. A mobile detailer's website puts the service area and travel first. A studio's website gives more room to location, drop-off and longer jobs such as ceramic coating and PPF.",
  },
  {
    question: "How much does a detailing website cost?",
    answer:
      "It depends on the pages, booking setup and integrations you need. You get a written scope and price before any paid work begins. Third-party subscriptions and usage fees are separate.",
  },
  {
    question: "How long does it take, and what happens after launch?",
    answer:
      "The timeline depends on the agreed scope and feedback. We plan, build and test, and you review everything before launch. Ongoing maintenance can be arranged separately.",
  },
  {
    question: "Who owns the website and its accounts?",
    answer:
      "Your business should keep control of its domain, accounts and customer data. Website licensing, hosting, access and handover are set out in the project agreement before work begins.",
  },
  {
    question: "What do you need from me to get started?",
    answer:
      "Your current website or Instagram page, your service list and pricing, and a quick overview of how you handle enquiries now. You provide any remaining content during the build, and you review everything before launch.",
  },
] as const;

/** What a detailing website needs, whoever builds it. */
const ESSENTIALS = [
  {
    title: "A page for each main service.",
    body: "Interior detailing, paint correction, ceramic coating and PPF answer different needs, so each deserves its own explanation.",
  },
  {
    title: "Packages people can compare.",
    body: "Say what each one includes, which vehicles it suits and, if you share prices, where they start.",
  },
  {
    title: "Photos of your own work.",
    body: "Real vehicles you have finished show more than stock photos.",
  },
  {
    title: "Where you work.",
    body: "A mobile detailer needs a clear service area. A studio needs its address, opening hours and drop-off details.",
  },
  {
    title: "One clear next step.",
    body: "Every page should lead to a booking request, a quote request or a call.",
  },
] as const;

const COMPARISON = [
  {
    aspect: "Layout",
    first: "Ready-made, and you fit your content into it",
    second: "Planned around your services, packages and photos",
  },
  {
    aspect: "Setup",
    first: "You usually write, arrange and test it yourself",
    second: "Planned, built and tested with you",
  },
  {
    aspect: "Booking and quotes",
    first: "Limited to what the template or its add-ons support",
    second: "Chosen around how you take work, within what your tools can connect to",
  },
  { aspect: "Upfront cost", first: "Usually lower", second: "Usually higher" },
  {
    aspect: "Good fit",
    first: "A new business with a short service list",
    second: "A business with several services, higher-value work or a specific booking process",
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
      title="Website design for auto detailing businesses"
      intro="A website that shows your work, explains your packages and makes it easy to enquire. We plan it around your services and how your customers choose them."
      cta="Discuss your website"
      secondary={{ label: "View a website example", to: PATH, hash: "example" }}
      interest="website"
      location="service_website"
      visual={<WebsiteHeroVisual />}
      problem={{
        title: "Good work is easy to miss when the basics are hard to find.",
        body: "If customers have to message you to learn what a package includes, what it costs or whether you cover their area, some won't ask.",
        outcomes: [
          "Customers can compare your packages before they contact you",
          "Your own finished vehicles do the convincing",
          "Every page leads to a request, a quote or a call",
        ],
      }}
      includedTitle="What OperantScale provides"
      includedIntro="We plan, design and build your website, then hand over the agreed accounts and access. The exact scope and price are agreed in writing before paid work begins."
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
          title: "Phone-first design",
          body: (
            <>
              We plan the phone layout first: readable packages, buttons that are easy to tap and a
              form that takes vehicle photos. Search engines get clear information about your
              services and areas too. For your Business Profile, see{" "}
              <InlineLink to="/services/google-visibility-for-detailers">
                local SEO for detailers
              </InlineLink>
              .
            </>
          ),
        },
      ]}
      beforeExample={
        <ServiceSection
          id="website-essentials"
          title="What should a professional detailing website include?"
        >
          <p>
            A customer should be able to see what you do, judge your work and contact you without
            having to ask for the basics.
          </p>
          <ul className="border-t border-border">
            {ESSENTIALS.map(({ title, body }) => (
              <li key={title} className="border-b border-border py-4">
                <strong className="font-medium text-foreground">{title}</strong> {body}
              </li>
            ))}
          </ul>
          <p>
            For more detail and a checklist, read{" "}
            <InlineLink to="/guides/what-an-auto-detailing-website-should-include">
              what an auto detailing website should include
            </InlineLink>
            .
          </p>
        </ServiceSection>
      }
      example={{
        title: "See how the pages work together.",
        body: "An example of how your detailing website could look and work. Yours is designed around your own brand, services and photos.",
        visual: <WebsiteExample />,
      }}
      afterExample={
        <ServiceSection
          id="template-or-custom"
          title="Should you use a template or a custom website?"
        >
          <p>
            A template can be enough when you are starting out, offer a few simple services and have
            time to set it up. A custom website makes more sense when your services need explaining
            or the site has to fit how you quote and book.
          </p>
          <ComparisonTable
            caption="Template website compared with a custom website"
            columns={["Template website", "Custom website"]}
            rows={COMPARISON}
          />
          <p>If a template would serve you well for now, we'll say so.</p>
        </ServiceSection>
      }
      steps={{
        title: "How does a website project work?",
        items: [
          {
            title: "Review",
            body: "We look at your current website or social pages, your services and how customers enquire.",
          },
          {
            title: "Plan and agree",
            body: "You get the pages, the scope and the price in writing before any paid work begins.",
          },
          {
            title: "Design and build",
            body: "We build the phone version first. You supply photos and details, and review as we go.",
          },
          {
            title: "Launch",
            body: "We test the pages and forms, publish the site and hand over the agreed access.",
          },
        ],
      }}
      limits={{
        items: [
          "Anything that isn't in your written scope, such as photography or a new logo",
          "Local SEO and Google Business Profile management, which is a separate service",
          "Promises about search positions or the number of enquiries",
          "In the free trial: the trial has one landing page, not a website with several pages",
        ],
        note: (
          <>
            Quote and booking forms can be part of the website. If you also want customer records
            and request management, see{" "}
            <InlineLink to="/services/booking-and-follow-up-for-detailers">
              booking and CRM setup
            </InlineLink>
            , or <InlineLink to="/demo/booking">try the booking demo</InlineLink> with sample data.
          </>
        ),
      }}
      faqTitle="Questions about your website"
      faqs={FAQS}
      closing={{
        title: "Let's plan your detailing website.",
        body: "Tell us about your business and share your current website or Instagram page. We'll review it and reply by email.",
      }}
    />
  );
}
