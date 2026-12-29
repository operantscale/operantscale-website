import { createFileRoute } from "@tanstack/react-router";
import { Images, LayoutList, Smartphone } from "lucide-react";
import { InlineLink, StepNumber } from "@/components/site/primitives";
import { ServicePage, ServiceSection, serviceSchemas } from "@/components/site/service-page";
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
  {
    question: "Do you build websites for mobile detailers as well as studios?",
    answer:
      "Yes. A mobile detailer's website puts the service area and travel first. A studio's website gives more room to location, drop-off and longer jobs such as ceramic coating and PPF.",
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
    template: "Ready-made, and you fit your content into it",
    custom: "Planned around your services, packages and photos",
  },
  {
    aspect: "Setup",
    template: "You usually write, arrange and test it yourself",
    custom: "Planned, built and tested with you",
  },
  {
    aspect: "Booking and quotes",
    template: "Limited to what the template or its add-ons support",
    custom: "Chosen around how you take work, within what your tools can connect to",
  },
  { aspect: "Upfront cost", template: "Usually lower", custom: "Usually higher" },
  {
    aspect: "Good fit",
    template: "A new business with a short service list",
    custom: "A business with several services, higher-value work or a specific booking process",
  },
] as const;

const REQUEST_STEPS = [
  {
    title: "They choose a service.",
    body: "The page explains the options before the form asks.",
  },
  {
    title: "They describe the vehicle.",
    body: "The form asks for the make, model, condition and photos.",
  },
  {
    title: "They suggest a time.",
    body: "It reaches you as a preference, not a confirmed appointment.",
  },
  {
    title: "You review it.",
    body: "You check the details and your schedule, then send a price or confirm the time.",
  },
  {
    title: "They get a clear answer.",
    body: "The customer knows what was agreed and what happens next.",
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
          title: "Mobile-friendly design and local visibility",
          body: "Make your website easy to use on phones and give search engines clear information about your services and service areas.",
        },
      ]}
      beforeExample={
        <>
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
          </ServiceSection>
          <ServiceSection id="phone-first" title="Why does the phone version come first?" tinted>
            <p>
              Someone who finds you through Instagram, a map listing or a shared link will often
              open your website on a phone. If the text is hard to read or the form is awkward,
              sending a message to another detailer is easier.
            </p>
            <p>
              We plan the phone layout first, then expand it for larger screens. That means readable
              packages, buttons that are easy to tap, photos sized for phones, and a form that lets
              customers add pictures of the vehicle from their phone.
            </p>
          </ServiceSection>
        </>
      }
      example={{
        title: "See how the pages work together.",
        body: "An example of how your detailing website could look and work. Yours is designed around your own brand, services and photos.",
        visual: <WebsiteExample />,
      }}
      afterExample={
        <>
          <ServiceSection
            id="template-or-custom"
            title="Should you use a template or a custom website?"
            tinted
          >
            <p>
              A template can be enough when you are starting out, offer a few simple services and
              have time to set it up. A custom website makes more sense when your services need
              explaining or the site has to fit how you quote and book.
            </p>
            <ComparisonTable />
            <p>If a template would serve you well for now, we'll say so.</p>
          </ServiceSection>
          <ServiceSection id="booking-requests" title="How should booking and quote requests work?">
            <p>
              The customer should give you enough detail to reply properly, and always know whether
              the appointment is confirmed.
            </p>
            <ol className="border-t border-border">
              {REQUEST_STEPS.map(({ title, body }, index) => (
                <li key={title} className="flex gap-4 border-b border-border py-4">
                  <span
                    aria-hidden="true"
                    className="w-5 shrink-0 font-medium text-accent tabular-nums"
                  >
                    <StepNumber value={index + 1} />
                  </span>
                  <p>
                    <strong className="font-medium text-foreground">{title}</strong> {body}
                  </p>
                </li>
              ))}
            </ol>
            <p>
              Work that depends on condition, such as paint correction, usually suits a quote
              request. Fixed packages can suit a direct booking if your booking tool supports it.
              You can <InlineLink to="/demo/booking">try the booking demo</InlineLink>, which uses
              sample data, or read about{" "}
              <InlineLink to="/services/booking-and-follow-up-for-detailers">
                booking and CRM setup
              </InlineLink>
              .
            </p>
          </ServiceSection>
        </>
      }
      faqTitle="Questions about your website"
      faqs={FAQS}
      closing={{
        title: "Let's talk about your website.",
        body: "Show us your current website or Instagram page. We'll review it and discuss what could work better for your detailing business.",
      }}
    />
  );
}

/**
 * Three columns from 640px. On phones each row stacks: its label, then the two answers side by
 * side. The roles keep it a table for screen readers when CSS changes the display type.
 */
function ComparisonTable() {
  const row = "border-b border-border max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:py-3";
  const cell = "align-top sm:py-3.5 sm:pr-5";
  return (
    <table role="table" className="w-full border-t border-border text-left text-[0.9375rem]">
      <caption className="sr-only">Template website compared with a custom website</caption>
      <thead role="rowgroup" className="max-sm:block">
        <tr role="row" className={row}>
          <th role="columnheader" scope="col" className="sm:w-1/5 max-sm:sr-only">
            <span className="sr-only">What to compare</span>
          </th>
          <th role="columnheader" scope="col" className={`${cell} font-medium text-foreground`}>
            Template website
          </th>
          <th role="columnheader" scope="col" className={`${cell} font-medium text-foreground`}>
            Custom website
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block">
        {COMPARISON.map(({ aspect, template, custom }) => (
          <tr key={aspect} role="row" className={row}>
            <th
              role="rowheader"
              scope="row"
              className={`${cell} font-medium text-foreground max-sm:col-span-2 max-sm:pb-1`}
            >
              {aspect}
            </th>
            <td role="cell" className={cell}>
              {template}
            </td>
            <td role="cell" className={cell}>
              {custom}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
