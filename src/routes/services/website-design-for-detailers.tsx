import { createFileRoute } from "@tanstack/react-router";
import { DemoBadge, DemoPreview } from "@/components/site/demos";
import { ButtonLink, ClosingCta, TextLink } from "@/components/site/primitives";
import {
  AudienceRows,
  CardGrid,
  DefinitionGrid,
  ExampleCards,
  FaqSection,
  Section,
  SectionHeader,
  ServiceHero,
  SplitText,
  StepGrid,
  serviceSchemas,
} from "@/components/site/service-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { pageHead } from "@/lib/seo";

/*
 * Service page: website design. Copy approved by the owner (Phase 8) and written to the rules
 * in docs/content/plan.md: no promise of visual editing for every site (each proposal states
 * whether a CMS is included), ownership per the written agreement, no rankings, timelines or
 * results, no client example until one is cleared.
 */

const PATH = "/services/website-design-for-detailers";
const TITLE = "Website Design for Auto Detailing Businesses | OperantScale";
const DESCRIPTION =
  "Websites for detailing businesses that explain your services, show your work and make enquiries and bookings easy, on any phone. Built by OperantScale.";
const H1 = "Website design for auto detailing businesses";
const CRUMB = "Website design";
const TOPIC = "Website & Online Presence";
const LOCATION = "service_website";

const GAPS = [
  {
    title: "Services that need explaining",
    body: "The difference between a maintenance wash, a two-stage correction and a ceramic coating isn't obvious to most customers. A good page explains it in their words.",
  },
  {
    title: "Prices that depend on the car",
    body: 'Many detailers quote by vehicle size or paint condition. The site needs a way to show starting points or collect details for a quote, not just a "Book now" button.',
  },
  {
    title: "Work that sells itself, if it's shown well",
    body: "Before-and-after photos and finished cars are your strongest proof. They need to load fast and look sharp on a phone.",
  },
  {
    title: "Customers who come from Instagram",
    body: "Many visitors arrive from the link in your bio. They need to land somewhere that continues the conversation, not a generic homepage.",
  },
] as const;

const NEEDS = [
  {
    title: "Clear services, packages and add-ons",
    body: "Each service and add-on with what's included, who it's for, how long it takes, and starting prices if you choose to show them.",
  },
  {
    title: "Enquiry flows for high-value work",
    body: "Ceramic coating, paint correction and PPF pages that ask for the vehicle, its condition and photos, so you can quote without a long back-and-forth.",
  },
  {
    title: "A next step on every page",
    body: "A clear way to book, request a quote, call or message, depending on how you work.",
  },
  {
    title: "Built for phones first",
    body: "Fast pages, tap-to-call, readable text and buttons sized for thumbs.",
  },
  {
    title: "Your work, shown properly",
    body: "Galleries and before-and-after pairs that load quickly.",
  },
  {
    title: "A landing page for social links",
    body: "A page for your Instagram or Facebook link that shows your main services and how to book.",
  },
  {
    title: "Search foundations",
    body: "Clear page titles, service pages, the areas you actually serve, and business details that match your Google Business Profile. Foundations help Google understand the business; they don't guarantee rankings.",
  },
  {
    title: "Trust details",
    body: "Who you are, where you work, what customers can expect, and real reviews if you have them.",
  },
] as const;

const AUDIENCE = [
  {
    title: "Mobile detailers",
    body: "A professional site with the areas you cover and easy booking from a phone.",
  },
  {
    title: "Detailing studios",
    body: "Packages, the space and the team presented properly.",
  },
  {
    title: "Coating, correction and PPF specialists",
    body: "Higher-value work that starts with a quote and needs explaining first.",
  },
  {
    title: "Instagram-first businesses",
    body: "Ready for a site of their own, so bookings don't depend on DMs.",
  },
  {
    title: "Businesses with an outdated site",
    body: "A site that no longer reflects the quality of the work.",
  },
] as const;

const PROCESS = [
  {
    title: "Conversation",
    body: "Your services, your customers, how bookings work today and what the site must do.",
  },
  {
    title: "Your current setup",
    body: "We look at your current site or social profiles, your booking tools and what already works.",
  },
  {
    title: "Written scope",
    body: "Pages, content, the booking or quote flow, whether a content management system or editing interface is included, and what we need from you: photos, prices and service details.",
  },
  {
    title: "Agreement",
    body: "We agree the work, including ownership, hosting and handover, before any paid work begins.",
  },
  {
    title: "Design, build and testing",
    body: "We design and build the site, review it with you, test it on phones and connect forms and booking.",
  },
  {
    title: "Handover",
    body: "We hand the site over and explain how it works. Ongoing maintenance, changes and marketing are separate unless they are in the scope.",
  },
] as const;

const EXAMPLES = [
  {
    title: "Example: a coating studio's website",
    body: "A visitor arrives from Instagram on the ceramic coating page. They see what each package includes, photos of finished cars and an aftercare note. They fill in a short form with the car, its condition and a few photos. The studio receives the details in one place and replies with a quote.",
  },
  {
    title: "Example: a mobile detailer's website",
    body: "A visitor searching on their phone lands on the maintenance wash page. They check that their area is covered, see what's included and tap through to book a time, or tap to call if they have a question.",
  },
] as const;

const FAQS = [
  {
    question: "Do you only build websites for detailing businesses?",
    answer:
      "Yes. OperantScale works only with auto detailing businesses, so the services, the questions customers ask and the way bookings work are familiar from the start.",
  },
  {
    question: "Can you redesign my current website?",
    answer:
      "Yes. We review what's there, keep what works, and set out in the written scope what we would change or rebuild.",
  },
  {
    question: "Can I update the website myself?",
    answer:
      "It depends on how the site is built. Each proposal states whether a content management system or editing interface is included, so you know before work starts what you will be able to change yourself.",
  },
  {
    question: "Can the website take bookings?",
    answer:
      "Yes. It can connect to a booking tool, a quote form or both, depending on your services and what your booking tool supports.",
  },
  {
    question: "Will the website get me to the top of Google?",
    answer:
      "No one can promise that. We build the foundations that help Google understand your business; ongoing Google visibility work is separate.",
  },
  {
    question: "I only use Instagram right now. Do I need a website?",
    answer:
      "Not always on day one, but a website gives you a place you control for your services, prices and booking. We can start with a single booking-focused page.",
  },
  {
    question: "Who owns the website and domain?",
    answer:
      "Domains are registered in your business's name wherever possible. Ownership, licensing, hosting and handover of the website itself are set out in the written project agreement, so you are not tied to an account we own.",
  },
] as const;

export const Route = createFileRoute("/services/website-design-for-detailers")({
  head: () => ({
    ...pageHead({ title: TITLE, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: "Website design for auto detailing businesses",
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
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <ServiceHero
          crumb={CRUMB}
          eyebrow="Website design"
          title={H1}
          intro="Your website is where a customer decides whether to book you or keep scrolling. We design websites for detailing businesses that explain your services clearly, show your work properly, and make it easy to enquire or book from a phone."
          actions={
            <>
              <ButtonLink
                to="/contact"
                topic={TOPIC}
                arrow
                track={{ name: "talk_website", location: `${LOCATION}_hero` }}
              >
                Talk about your website
              </ButtonLink>
              <ButtonLink to={PATH} hash="whats-included" variant="secondary">
                See what's included
              </ButtonLink>
            </>
          }
        />

        <Section labelledBy="preview-title">
          <SectionHeader
            id="preview-title"
            eyebrow="Preview"
            title="What a storefront can look like"
            intro="Reference builds with sample data, not client projects."
          />
          <div className="mt-6">
            <DemoBadge />
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <DemoPreview id="landing-page" />
            <DemoPreview id="booking-intake" />
          </div>
          <div className="mt-6">
            <TextLink to="/demo">Try the interactive demo</TextLink>
          </div>
        </Section>

        <Section labelledBy="gaps-title">
          <SectionHeader
            id="gaps-title"
            eyebrow="The problem"
            title="Why a general template often falls short"
            intro="Templates are built for any business. Detailing has its own questions that a customer needs answered before they book."
          />
          <CardGrid items={GAPS} />
        </Section>

        <Section labelledBy="needs-title" id="whats-included">
          <SectionHeader
            id="needs-title"
            eyebrow="What's included"
            title="What a detailing website needs"
            intro="What goes into your site is agreed in the written scope, based on your services and how you take bookings."
          />
          <DefinitionGrid items={NEEDS} />
        </Section>

        <Section labelledBy="connected-title">
          <SplitText
            id="connected-title"
            eyebrow="Booking"
            title="Connected to how you take bookings"
          >
            <p>
              A website works best when it hands enquiries to the right place. We can connect your
              site to a booking or CRM tool, a quote form and missed-call text back, where your
              tools support them, so new enquiries are captured and followed up.
            </p>
            <p className="text-foreground">
              Domains and accounts are set up in your business's name wherever possible.
            </p>
            <div>
              <TextLink to="/services/booking-and-follow-up-for-detailers">
                See how booking and follow-up works
              </TextLink>
            </div>
          </SplitText>
        </Section>

        <Section labelledBy="audience-title">
          <SectionHeader id="audience-title" eyebrow="Fit" title="Who it's for" />
          <AudienceRows items={AUDIENCE} />
        </Section>

        <Section labelledBy="process-title">
          <SectionHeader
            id="process-title"
            eyebrow="Process"
            title="How a website project runs"
            intro="A written scope comes before any paid work, including whether you'll be able to edit the site yourself."
          />
          <StepGrid steps={PROCESS} label="Step" columns={3} />
          <div className="mt-10">
            <ButtonLink
              to="/contact"
              topic={TOPIC}
              arrow
              track={{ name: "talk_website", location: `${LOCATION}_process` }}
            >
              Talk about your website
            </ButtonLink>
          </div>
        </Section>

        <Section labelledBy="pricing-title">
          <SplitText
            id="pricing-title"
            eyebrow="Cost and time"
            title="What sets the price and timeline"
          >
            <p>
              Number of pages, the booking or quote flow, tools that need connecting, and how ready
              your photos, prices and service details are.
            </p>
            <p>
              Solo and mobile detailers often need one booking-focused page. Studios usually need
              separate pages for coating, correction and PPF with inspection intake.
            </p>
            <p className="text-foreground">
              Price and timeline are written into the scope before any paid work.
            </p>
          </SplitText>
        </Section>

        <Section labelledBy="examples-title">
          <SectionHeader
            id="examples-title"
            eyebrow="Examples, not client results"
            title="How a detailing website can work"
            intro="Two illustrations of how a visitor moves from finding a page to booking or requesting a quote. They are examples, not client projects."
          />
          <ExampleCards items={EXAMPLES} />
        </Section>

        <FaqSection title="Questions about detailing websites" faqs={FAQS} />

        <ClosingCta
          title="Show us your current site or Instagram."
          body="Tell us how customers find and book you today, and what you'd like your website to do. We'll come back to discuss the next steps."
          cta="Talk about your website"
          topic={TOPIC}
          location={`${LOCATION}_final`}
        />
      </main>
      <SiteFooter />
    </>
  );
}
