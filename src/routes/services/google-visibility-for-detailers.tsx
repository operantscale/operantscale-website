import { createFileRoute } from "@tanstack/react-router";
import { ListChecks, MapPin, Search } from "lucide-react";
import { ExternalLink, InlineLink, StepNumber } from "@/components/site/primitives";
import { ServicePage, ServiceSection, serviceSchemas } from "@/components/site/service-page";
import { VisibilityExample, VisibilityHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: local SEO and Google Business Profile. No promise of positions, leads, timelines or
 * traffic. The monthly section follows the scope sheet the owner reviews; do not add quantities,
 * response times or prices to it. Statements about Google come from its Business Profile Help pages,
 * checked 2026-12-29.
 */

const PATH = "/services/google-visibility-for-detailers";
const NAME = "Local SEO & Google Business Profile for Auto Detailers";
const DESCRIPTION =
  "Local SEO for auto detailing businesses: Google Business Profile, website content, local keyword research and directory listings. No ranking promises.";
const CRUMB = "Google Business Profile & Local SEO";

const FAQS = [
  {
    question: "Can you guarantee the first position on Google?",
    answer:
      "No, and nobody can. Google says there is no way to request or pay for a better local ranking. We work on the parts you can influence: accurate information, clear service pages and consistent listings.",
  },
  {
    question: "I am a mobile detailer without a studio. Can I have a Google Business Profile?",
    answer:
      "Yes, if you travel to customers. Google treats this as a service-area business: you list the areas you cover and remove your address if customers do not visit it.",
  },
  {
    question: "Do I need a website as well as a Google Business Profile?",
    answer:
      "You can have a profile without a website. A website gives you room to explain each service, show your work and take booking or quote requests, which a profile alone does not do as well.",
  },
  {
    question: "How long does local SEO take to show a difference?",
    answer:
      "There is no fixed timeline. It depends on your area, your competitors and where you start. Search results also move from day to day, so it is better to compare longer periods than single days.",
  },
] as const;

/** Google's three local ranking factors, and what a detailer can do about each. */
const FACTORS = [
  {
    title: "Relevance.",
    body: "How well your profile matches the search. Accurate categories, listed services and clear service pages help here.",
  },
  {
    title: "Distance.",
    body: "How far you are from the person searching. You cannot change this, but your address or service area has to be correct.",
  },
  {
    title: "Prominence.",
    body: "How well known your business is. Google mentions links from other websites and reviews. Both should be genuine and take time to earn.",
  },
] as const;

const STEPS = [
  {
    title: "Check what is there now.",
    body: "We look at your profile, website and main listings, and note what is missing, wrong or out of date.",
  },
  {
    title: "Choose what to be found for.",
    body: "We match the services you want more of with the places you serve and the words customers use.",
  },
  {
    title: "Correct and complete.",
    body: "We work through the agreed changes to your profile, website pages and listings.",
  },
  {
    title: "Compare with the starting point.",
    body: "We record the starting position first, so later changes can be checked against it.",
  },
] as const;

/** What monthly management covers. Each item is one line of the scope sheet. */
const MONTHLY = [
  {
    title: "Performance review",
    body: "We compare Google Search Console with earlier periods, plus Google Analytics and Business Profile performance where we have access.",
  },
  {
    title: "Keyword tracking",
    body: "We follow the agreed services and areas, and note changes in visibility and new opportunities.",
  },
  {
    title: "Website checks",
    body: "We check that important pages open and can be indexed, and look for broken links, sitemap or canonical errors and slow pages.",
  },
  {
    title: "Business Profile",
    body: "We keep categories, services, hours, service areas and links accurate, and add the photos and updates you approve.",
  },
  {
    title: "Directory listings",
    body: "We look for wrong or duplicate business details and correct the listings agreed as priorities.",
  },
  {
    title: "Page improvement",
    body: "We work on one priority page or issue: its title, headings, content or internal links.",
  },
  {
    title: "Content planning",
    body: "We suggest the topics and page changes that look most useful next.",
  },
  {
    title: "Monthly report",
    body: "You get a short summary of the work done, search visibility, technical findings and next month's priorities.",
  },
] as const;

const MONTHLY_NOTES = [
  {
    title: "What we need from you",
    items: [
      "Manager access to your Business Profile, and access to Search Console and your website",
      "News of any change to your services, hours or areas",
      "Your approval before photos, updates or page changes go live",
    ],
  },
  {
    title: "What is agreed separately",
    items: [
      "Writing new articles or building new pages",
      "Website redesigns and larger development work",
      "Fees for third-party tools or paid directories",
    ],
  },
] as const;

export const Route = createFileRoute("/services/google-visibility-for-detailers")({
  head: () => ({
    ...pageHead({ title: `${NAME} | OperantScale`, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: NAME,
      serviceType: "Local SEO",
      description: DESCRIPTION,
      crumb: CRUMB,
      faqs: FAQS,
    }),
  }),
  component: VisibilityPage,
});

function VisibilityPage() {
  return (
    <ServicePage
      crumb={CRUMB}
      eyebrow={CRUMB}
      title="Local SEO and Google Business Profile setup for auto detailers."
      intro="When someone nearby looks for ceramic coating or a full detail, your business should be easy to find and easy to understand. We improve your Google Business Profile, website content and listings so they describe the work you do and the areas you serve."
      cta="Discuss Your Local SEO"
      secondary={{ label: "See an Example", to: PATH, hash: "example" }}
      topic="Local SEO"
      location="service_visibility"
      visual={<VisibilityHeroVisual />}
      included={[
        {
          Icon: MapPin,
          title: "Google Business Profile",
          body: "Complete and correct your categories, services, service area, opening hours, photos and booking or website link.",
        },
        {
          Icon: Search,
          title: "Local keywords and website content",
          body: (
            <>
              Find the words local customers use for your services, then improve the titles,
              headings and content of your{" "}
              <InlineLink to="/services/website-design-for-detailers">detailing website</InlineLink>{" "}
              to match.
            </>
          ),
        },
        {
          Icon: ListChecks,
          title: "Citations and directories",
          body: "Correct your business name, contact details and services on relevant directories, and add listings where a useful one is missing.",
        },
      ]}
      beforeExample={
        <>
          <ServiceSection
            id="local-results"
            title="How does Google choose which local businesses to show?"
          >
            <p>
              Google says local results are mainly based on relevance, distance and prominence. This
              is what each one means for a detailing business:
            </p>
            <ul className="border-t border-border">
              {FACTORS.map(({ title, body }) => (
                <li key={title} className="border-b border-border py-4">
                  <strong className="font-medium text-foreground">{title}</strong> {body}
                </li>
              ))}
            </ul>
            <p>
              Source:{" "}
              <ExternalLink href="https://support.google.com/business/answer/7091">
                Google's tips to improve your local ranking
              </ExternalLink>
              .
            </p>
          </ServiceSection>
          <ServiceSection id="mobile-or-studio" title="Mobile detailer or studio?" tinted>
            <p>
              <strong className="font-medium text-foreground">
                If you only travel to customers,
              </strong>{" "}
              your profile should show the areas you serve and not your home address. Google allows
              one profile for the whole area.
            </p>
            <p>
              <strong className="font-medium text-foreground">If customers visit you,</strong> your
              profile should show the address and the hours when someone is there. Google expects a
              storefront to have permanent signage.
            </p>
            <p>
              <strong className="font-medium text-foreground">If you do both,</strong> you can show
              your studio and a service area on the same profile. Creating extra profiles for places
              where you have no real location is against Google's rules, so we do not do it.
            </p>
            <p>
              To set it up yourself, follow our{" "}
              <InlineLink to="/guides/google-business-profile-for-detailers">
                Google Business Profile guide for detailers
              </InlineLink>
              .
            </p>
          </ServiceSection>
        </>
      }
      example={{
        title: "The same business, described the same way everywhere.",
        body: "An example of one studio's details across three places. Customers see the same name, area and services wherever they find it.",
        visual: <VisibilityExample />,
      }}
      afterExample={
        <>
          <ServiceSection id="how-we-work" title="How does the work start?" tinted>
            <ol className="border-t border-border">
              {STEPS.map(({ title, body }, index) => (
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
              Your business should stay the owner of its profile. Google lets an owner add managers
              and remove them later, so you do not need to share your password.
            </p>
          </ServiceSection>
          <ServiceSection id="monthly-management" title="Ongoing Local SEO Management">
            <p>
              Your services, hours and competitors change, so local SEO needs regular attention.
              After the first round of work, we can look after it every month:
            </p>
            <dl className="border-t border-border">
              {MONTHLY.map(({ title, body }) => (
                <div
                  key={title}
                  className="border-b border-border py-3.5 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-x-5"
                >
                  <dt className="font-medium text-foreground">{title}</dt>
                  <dd>{body}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-x-10 gap-y-6 pt-2 sm:grid-cols-2">
              {MONTHLY_NOTES.map(({ title, items }) => (
                <div key={title}>
                  <h3 className="font-medium text-foreground">{title}</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-accent">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p>
              Paid advertising and social media management are not part of this service. The exact
              monthly scope is agreed in writing before the work begins.
            </p>
          </ServiceSection>
          <ServiceSection id="no-promises" title="What do we not promise?" tinted>
            <p>
              We do not promise a position, a number of calls or a date. We also do not buy links,
              write reviews or offer rewards for them, or publish near-identical pages for every
              town.
            </p>
            <p>
              Being found is only the first step. Customers still need a{" "}
              <InlineLink to="/services/booking-and-follow-up-for-detailers">
                clear way to request a booking
              </InlineLink>{" "}
              once they reach you.
            </p>
          </ServiceSection>
        </>
      }
      trial={{
        title: "Need somewhere to send those visitors?",
        body: "Local SEO and Google Business Profile work aren't part of the free trial. The trial gives you a landing page, an online booking system and a basic CRM, so people who find you have a clear way to book.",
      }}
      faqTitle="Questions about local SEO"
      faqs={FAQS}
      closing={{
        title: "Let's see how customers find you on Google today.",
        body: "Send us your website or Google Business Profile and the areas you serve. We'll review what customers see now and discuss what could be clearer.",
      }}
    />
  );
}
