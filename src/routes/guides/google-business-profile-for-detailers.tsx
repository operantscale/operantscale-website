import { createFileRoute } from "@tanstack/react-router";
import { GuidePage, LeadList, type GuideSection } from "@/components/site/guide-page";
import { InlineLink } from "@/components/site/primitives";
import { PROFILE_GUIDE, guideHead } from "@/lib/guides";

/* Guide: Google Business Profile. Google's rules come from the help pages in SOURCES, checked 2026-12-30. */

const SECTIONS: readonly GuideSection[] = [
  {
    id: "address",
    title: "Should you show an address or a service area?",
    body: (
      <>
        <p>It depends on where you meet customers. Google separates three situations:</p>
        <LeadList
          items={[
            {
              title: "You only travel to customers.",
              body: "You are a service-area business. Remove your address and list the areas you serve. You can have one profile for the whole area.",
            },
            {
              title: "Customers come to your studio.",
              body: "Show the address and the hours when staff are there. Google expects permanent signage at the location.",
            },
            {
              title: "You do both.",
              body: "Google calls this a hybrid business. You can show the studio address and a service area on the same profile.",
            },
          ]}
        />
        <p>
          If you work from home and have no permanent sign, Google says to list the business as a
          service-area business. You can add up to 20 areas by city, postal code or similar, but not
          a radius. Google also says the edges should be within about two hours' drive of your base.
        </p>
      </>
    ),
  },
  {
    id: "name-and-category",
    title: "Which name and category should you choose?",
    body: (
      <>
        <p>
          Use your real business name, exactly as it appears on your sign, van and invoices. Do not
          add services or towns to it.
        </p>
        <p>
          For the category, search Google's list and pick the closest match to your main work. You
          cannot create your own. Google asks you to use as few categories as you need, so add
          another only if it describes a real part of your business. If you send film work to
          another company, film installation is not your category.
        </p>
      </>
    ),
  },
  {
    id: "services",
    title: "How should you list your services?",
    body: (
      <>
        <p>
          If your category offers a services list, add each service customers ask for by name, then
          write a short description. For example:
        </p>
        <LeadList
          items={[
            {
              title: "Interior detail.",
              body: "Seats, carpets, dashboard, door panels and inside glass. Pet hair and heavy stains may need extra time.",
            },
            {
              title: "Paint correction.",
              body: "Machine polishing to reduce swirls and light scratches. We inspect the paint before confirming a price.",
            },
          ]}
        />
        <p>
          You can add a price to a service in its own field. Keep prices and phone numbers out of
          the name of a custom service, as Google asks.
        </p>
      </>
    ),
  },
  {
    id: "photos",
    title: "Which photos should you add?",
    body: (
      <>
        <p>
          Add photos that answer a customer's questions before they call: finished vehicles, close
          views of the work, you or your team working, and the studio front or van so people
          recognise it.
        </p>
        <p>
          Use only your own work, cover number plates and ask the owner first. A few new photos
          after good jobs keep the profile current.
        </p>
      </>
    ),
  },
  {
    id: "reviews",
    title: "How should you ask for reviews?",
    body: (
      <>
        <p>
          Ask when the customer has just seen the finished car. Google lets you create a link or QR
          code, so you can put it in your aftercare message or on a card at collection. For example:
        </p>
        <blockquote className="rounded-2xl border border-border bg-card p-5">
          <p>
            Thanks for bringing the car in today. If you have a minute, an honest review on Google
            helps other owners know what to expect. Here is the link.
          </p>
        </blockquote>
        <LeadList
          items={[
            {
              title: "Do not offer anything in return.",
              body: "Google strictly prohibits free or discounted services in exchange for reviews, for changing them or for removing them.",
            },
            {
              title: "Ask every customer.",
              body: "Not only the ones you expect to be happy.",
            },
            {
              title: "Reply calmly.",
              body: "Answer the point, keep private details out and offer to continue by phone if it is complicated.",
            },
          ]}
        />
      </>
    ),
  },
  {
    id: "mistakes",
    title: "What are the common mistakes?",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Showing a home address that customers never visit</li>
        <li>Creating a second profile for a town where you have no real location</li>
        <li>Adding keywords to the business name</li>
        <li>Leaving old hours, prices or services online</li>
        <li>Linking to an Instagram page when you have a website with a request form</li>
        <li>Letting someone else create the profile in their own account and keep ownership</li>
      </ul>
    ),
  },
  {
    id: "results",
    title: "Will it put you at the top of Google Maps?",
    body: (
      <>
        <p>
          Nobody can promise that. Google says local results are mainly based on relevance, distance
          and prominence, and that there is no way to request or pay for a better local ranking. A
          complete profile helps with the first one. Genuine reviews and mentions help with the
          third.
        </p>
        <p>
          Once the profile is verified, its Performance section shows how people found it and what
          they did next. Compare similar periods, and ask new customers how they found you, because
          the report does not show which of them booked.
        </p>
      </>
    ),
  },
  {
    id: "website",
    title: "How does it work with your website?",
    body: (
      <p>
        The profile gets you noticed, and the website explains the work and takes the request. Use
        the same name, phone number and services in both, and link the profile to the page that
        helps most. Our guide to{" "}
        <InlineLink to="/guides/what-an-auto-detailing-website-should-include">
          what a detailing website should include
        </InlineLink>{" "}
        covers the other half. If you want both looked after together, see our{" "}
        <InlineLink to="/services/google-visibility-for-detailers">
          local SEO service for detailers
        </InlineLink>
        .
      </p>
    ),
  },
];

const HELP = "https://support.google.com/business/answer/";

const SOURCES = [
  { label: "Google: Guidelines for representing your business", href: `${HELP}3038177` },
  { label: "Google: Service-area and hybrid businesses", href: `${HELP}9157481` },
  { label: "Google: Manage your business category", href: `${HELP}7249669` },
  { label: "Google: Manage your services", href: `${HELP}9455399` },
  { label: "Google: Tips to get more reviews", href: `${HELP}3474122` },
  { label: "Google: Tips to improve your local ranking", href: `${HELP}7091` },
  { label: "Google: Understand your profile performance", href: `${HELP}9918094` },
] as const;

export const Route = createFileRoute("/guides/google-business-profile-for-detailers")({
  head: () => guideHead(PROFILE_GUIDE),
  component: ProfileGuidePage,
});

function ProfileGuidePage() {
  return (
    <GuidePage
      guide={PROFILE_GUIDE}
      answer="Create one verified profile that matches your real business. Show your address only if customers visit it, choose the closest category, describe your services in plain words, add photos of your own work, and ask every customer for an honest review without offering anything in return."
      sections={SECTIONS}
      sources={SOURCES}
      service={{
        label: "Local SEO and Google Business Profile service",
        to: "/services/google-visibility-for-detailers",
        body: "We set up and correct profiles, website content and listings for mobile detailers and studios.",
      }}
      closing={{
        title: "Not sure what your profile is missing?",
        body: "Tell us your business name and the areas you serve. We'll look at your profile as a customer would and reply by email.",
        cta: "Discuss your local SEO",
        interest: "local-seo",
        location: "guide_profile_final",
      }}
    />
  );
}
