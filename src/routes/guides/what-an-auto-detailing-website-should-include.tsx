import { createFileRoute } from "@tanstack/react-router";
import { GuidePage, LeadList, type GuideSection } from "@/components/site/guide-page";
import { InlineLink } from "@/components/site/primitives";
import { ComparisonTable } from "@/components/site/service-page";
import { DemoFigure } from "@/components/site/service-visuals";
import { WEBSITE_GUIDE, guideHead } from "@/lib/guides";

/* Guide: website contents. Wording examples and times are illustrations, not client data. */

const WORDING = [
  {
    aspect: "Package name",
    first: "Gold package",
    second: "Interior and exterior detail for daily drivers",
  },
  {
    aspect: "What is included",
    first: "Full interior clean",
    second: "Seats, carpets, dashboard, door panels and inside glass",
  },
  {
    aspect: "Price",
    first: "Contact us for pricing",
    second: "Starting price by vehicle size, confirmed after we see photos",
  },
  {
    aspect: "Time needed",
    first: "Quick turnaround",
    second: "Usually one working day, longer if the interior is heavily soiled",
  },
] as const;

const CHECKLIST = [
  "A new visitor can tell what you do and where within a few seconds.",
  "Each main service has its own page or its own clear section.",
  "Every package says what is included and what is not.",
  "Prices, or what changes the price, are explained.",
  "Photos show vehicles you have worked on yourself.",
  "Your service area, or your address and hours, are written as text.",
  "Every page has one obvious way to request a quote or a time.",
  "The form asks about the vehicle and accepts photos.",
  "Customers are told what happens after they send the form.",
  "You have tested the whole site, including the form, on a phone.",
] as const;

const SECTIONS: readonly GuideSection[] = [
  {
    id: "pages",
    title: "Which pages does it need?",
    body: (
      <>
        <p>Most detailing businesses can start with five kinds of page:</p>
        <LeadList
          items={[
            {
              title: "Home.",
              body: "What you do, where you do it, a few strong photos and the main button.",
            },
            {
              title: "Services.",
              body: "One page for each service people ask about by name, such as ceramic coating, paint correction, PPF or interior detailing.",
            },
            {
              title: "Your work.",
              body: "Finished vehicles, grouped by service so customers can find something similar to theirs.",
            },
            {
              title: "About.",
              body: "Who does the work, how long you have done it and any training you can prove.",
            },
            {
              title: "Contact or booking.",
              body: "The form, your phone number, and your service area or address.",
            },
          ]}
        />
        <p>
          If you offer two simple packages, one well organised page can do the same job. Add pages
          when a service needs more explaining, not to make the site look bigger.
        </p>
      </>
    ),
  },
  {
    id: "packages",
    title: "How should you explain services and packages?",
    body: (
      <>
        <p>
          Customers often do not know the difference between a wash, a detail and a correction.
          Write for that person. A good service page answers what it is, what is included, which
          vehicles it suits, how long it takes and what affects the price.
        </p>
        <p>Compare how the same package can be described:</p>
        <ComparisonTable
          caption="Vague package wording compared with clear wording"
          columns={["Vague", "Clear"]}
          rows={WORDING}
        />
        <p>
          You do not have to publish exact prices. If the price depends on size and condition, say
          so, and tell customers what you need to see before you can confirm it.
        </p>
        <DemoFigure
          title="yourstudio.com"
          shot={{
            name: "website-packages",
            alt: "Example website with three detailing packages, each with a photo, what is included, a starting price and a quote button",
            width: 1568,
            height: 980,
          }}
          phone={{ width: 780, height: 1040 }}
          caption="Our example website: each package shows what is included, a starting price and how to ask for a quote."
        />
      </>
    ),
  },
  {
    id: "photos",
    title: "Which photos should you use?",
    body: (
      <>
        <p>
          Use your own work, even if you only have a few good photos. Stock photos do not show a
          customer what you can do with their car.
        </p>
        <LeadList
          items={[
            {
              title: "Keep before and after honest.",
              body: "Use the same angle, distance and light, so the difference comes from the work.",
            },
            {
              title: "Say what was done.",
              body: "A short caption with the vehicle and service is more useful than a photo alone.",
            },
            {
              title: "Protect the customer.",
              body: "Ask before you publish, and cover number plates and anything personal.",
            },
            {
              title: "Resize large files.",
              body: "Photos straight from a phone or camera can make pages slow to open.",
            },
          ]}
        />
      </>
    ),
  },
  {
    id: "mobile-or-studio",
    title: "What changes for mobile detailers and studios?",
    body: (
      <>
        <p>
          <strong className="font-medium text-foreground">Mobile detailers</strong> should name the
          towns or areas they cover, say whether travel costs extra, and explain what they need on
          site, such as water, power or space to open the doors.
        </p>
        <p>
          <strong className="font-medium text-foreground">Studios</strong> should show the address,
          opening hours and parking, and explain drop-off, collection and how long the vehicle
          stays. For ceramic coating and PPF, explain the inspection and any aftercare too.
        </p>
        <p>If you do both, separate the two clearly so nobody books the wrong one.</p>
      </>
    ),
  },
  {
    id: "enquiries",
    title: "How should customers request a quote or booking?",
    body: (
      <>
        <p>
          Ask for what you need to give a useful reply, and no more. For most detailing work that
          means:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Name and one reliable way to reach them</li>
          <li>Vehicle make, model and year</li>
          <li>The service they are interested in</li>
          <li>Condition, with photos if they can add them</li>
          <li>Where the vehicle is, if you travel</li>
          <li>A preferred day or time</li>
        </ul>
        <p>
          Then say what happens next. If the time is only a request, write that beside the button,
          so nobody arrives for an appointment you never confirmed. You can{" "}
          <InlineLink to="/demo/booking">try our booking demo</InlineLink> to see one way to do it.
        </p>
      </>
    ),
  },
  {
    id: "location",
    title: "How do you show where you work?",
    body: (
      <>
        <p>
          Write your town and service areas as normal text, not only inside an image or map. Keep
          your business name and phone number the same on your website, Google profile and social
          pages.
        </p>
        <p>
          Avoid making twenty copies of a page with only the town name changed. They give customers
          nothing new. Our{" "}
          <InlineLink to="/guides/google-business-profile-for-detailers">
            Google Business Profile guide
          </InlineLink>{" "}
          covers the listing itself.
        </p>
      </>
    ),
  },
  {
    id: "builder-or-custom",
    title: "Is a website builder enough?",
    body: (
      <p>
        It can be. A builder suits a new business with a short service list and time to set it up. A
        custom site makes more sense when your services need explaining or the site has to fit the
        way you quote and book. We compare both on our{" "}
        <InlineLink to="/services/website-design-for-detailers">website design page</InlineLink>.
      </p>
    ),
  },
  {
    id: "checklist",
    title: "Checklist: review your own website",
    body: (
      <>
        <p>Open your website on a phone and go through these ten points:</p>
        <ol className="list-decimal space-y-2 pl-5 marker:font-medium marker:text-accent">
          {CHECKLIST.map((item) => (
            <li key={item} className="pl-1.5">
              {item}
            </li>
          ))}
        </ol>
        <p>
          If several are missing, start with the request form and your main service page. Those are
          closest to the moment a customer decides.
        </p>
      </>
    ),
  },
];

export const Route = createFileRoute("/guides/what-an-auto-detailing-website-should-include")({
  head: () => guideHead(WEBSITE_GUIDE),
  component: WebsiteGuidePage,
});

function WebsiteGuidePage() {
  return (
    <GuidePage
      guide={WEBSITE_GUIDE}
      answer="An auto detailing website should show what you offer, what each service includes, where you work, photos of your own finished vehicles, and one clear way to request a quote or booking. Get those five right before you add anything else."
      sections={SECTIONS}
      service={{
        label: "Website design for detailing businesses",
        to: "/services/website-design-for-detailers",
        body: "We plan, design and build websites for detailing businesses around their services, photos and way of booking.",
      }}
      closing={{
        title: "Want a second opinion on your website?",
        body: "Send us the link. We'll look at it from a customer's side and discuss what could be clearer.",
        cta: "Discuss Your Website",
        topic: "Website & Online Presence",
        location: "guide_website_final",
      }}
    />
  );
}
