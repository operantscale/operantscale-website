import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, ClipboardList, UsersRound } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import {
  ComparisonTable,
  ServicePage,
  ServiceSection,
  serviceSchemas,
} from "@/components/site/service-page";
import { BookingExample, BookingHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: booking and CRM. The address predates the separate follow-up page and stays, so
 * existing links and search results keep working. OperantScale sets up tools and owns no platform;
 * a requested time is never called a confirmed appointment.
 */

const PATH = "/services/booking-and-follow-up-for-detailers";
const NAME = "Booking and CRM Setup for Auto Detailing Businesses";
const DESCRIPTION =
  "Online booking and customer CRM setup for auto detailing businesses. Customers send their service, vehicle, photos and preferred time, and you manage it in one place.";
const CRUMB = "Booking & Customer CRM";

const FAQS = [
  {
    question: "Can customers submit vehicle photos?",
    answer:
      "Yes. The request form can ask for photos of the vehicle and its condition, so you can see what you're quoting before you reply.",
  },
  {
    question: "Can customers request preferred appointment times?",
    answer:
      "Yes. Customers choose the day and time that suits them, and it reaches you as a preference. You check your schedule and confirm the final time.",
  },
  {
    question: "Who owns the accounts and customer data?",
    answer:
      "Your business should keep control of its accounts and customer data. Access and handover are set out in the project agreement before work begins.",
  },
  {
    question: "Do I need a new website to take online bookings?",
    answer:
      "Not always. We first check whether a booking form or link can be added to your current website. If you need a new one, we can design and build that too.",
  },
] as const;

const REQUEST_OR_INSTANT = [
  {
    aspect: "What the customer does",
    first: "Sends the service, vehicle, photos and a preferred time",
    second: "Picks an open time and books it",
  },
  {
    aspect: "When it is confirmed",
    first: "After you review and reply",
    second: "Straight away, under the rules you set",
  },
  {
    aspect: "Works well for",
    first: "Paint correction, ceramic coating, PPF and vehicles in unknown condition",
    second: "Fixed packages with a predictable length",
  },
  {
    aspect: "Watch out for",
    first: "Slow replies can lose the job",
    second: "Wrong time estimates can overfill your day",
  },
] as const;

/** What we check before a customer's existing tools go into the project scope. */
const TOOL_CHECKS = [
  {
    title: "What you use today.",
    body: "Your website, calendar, booking tool, spreadsheets and message inboxes.",
  },
  {
    title: "What can connect.",
    body: "Some tools share information directly. Others need an extra step or cannot connect.",
  },
  {
    title: "What is worth keeping.",
    body: "If a tool already does its job, we work around it.",
  },
] as const;

const RECORD_FIELDS = [
  "Contact details and how they prefer to be reached",
  "Each vehicle, with its make, model and photos",
  "Services requested, quoted and completed",
  "Notes that affect the work, such as coatings or damage",
  "The next action and its date",
] as const;

export const Route = createFileRoute("/services/booking-and-follow-up-for-detailers")({
  head: () => ({
    ...pageHead({ title: `${NAME} | OperantScale`, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: NAME,
      serviceType: "Booking and CRM setup",
      description: DESCRIPTION,
      crumb: CRUMB,
      faqs: FAQS,
    }),
  }),
  component: BookingPage,
});

function BookingPage() {
  return (
    <ServicePage
      crumb={CRUMB}
      eyebrow="Online Booking & Customer CRM"
      title="Online booking and CRM setup for detailing businesses."
      intro="Give customers a clear way to choose a service, share their vehicle details and request an appointment. We set up and connect the tools behind it, so requests and customer records stay organised in one place."
      cta="Discuss Your Booking Setup"
      secondary={{ label: "Try the Booking Demo", to: "/demo/booking" }}
      topic="Online Booking"
      location="service_booking"
      visual={<BookingHeroVisual />}
      included={[
        {
          id: "online-booking",
          Icon: CalendarCheck,
          title: "Online booking and quote requests",
          body: (
            <>
              Let customers select services, provide vehicle information, upload photos and request
              a preferred appointment time. If you don't have a website for it yet, see our{" "}
              <InlineLink to="/services/website-design-for-detailers">
                detailing website design service
              </InlineLink>
              .
            </>
          ),
        },
        {
          id: "customer-crm",
          Icon: UsersRound,
          title: "Customer and vehicle records",
          body: "Keep customer contact information, vehicle details, enquiries and service history organised.",
        },
        {
          Icon: ClipboardList,
          title: "Booking and enquiry management",
          body: (
            <>
              Review new requests, manage appointment information and see the next action for each
              one. Quotes still waiting for an answer are covered by our{" "}
              <InlineLink to="/services/customer-follow-up-for-detailers">
                customer follow-up service
              </InlineLink>
              .
            </>
          ),
        },
      ]}
      beforeExample={
        <>
          <ServiceSection id="setup-service" title="Is this software or a setup service?">
            <p>
              It is a setup service. OperantScale does not sell its own booking or CRM software.
            </p>
            <p>
              We look at how you take bookings now, then set up and connect suitable tools around
              that. This can mean improving what you already use, or adding a tool where something
              is missing. Subscriptions and usage fees from other providers are separate from our
              project price.
            </p>
          </ServiceSection>
          <ServiceSection
            id="request-or-instant"
            title="Should customers request a time or book instantly?"
            tinted
          >
            <p>
              Many detailing jobs need a look at the vehicle before the price or time is certain.
              Fixed services are simpler. You can use one approach or both, where your booking tool
              supports it.
            </p>
            <ComparisonTable
              caption="Booking request compared with instant booking"
              columns={["Booking request", "Instant booking"]}
              rows={REQUEST_OR_INSTANT}
            />
          </ServiceSection>
        </>
      }
      example={{
        title: "One request, seen from both sides.",
        body: "A customer asks about ceramic coating. Everything they enter arrives in the shop's dashboard as one record.",
        visual: <BookingExample />,
      }}
      afterExample={
        <>
          <ServiceSection
            id="your-tools"
            title="Can it work with the tools you already use?"
            tinted
          >
            <p>
              Often, yes. We check your current setup before anything is added to the project scope:
            </p>
            <ul className="border-t border-border">
              {TOOL_CHECKS.map(({ title, body }) => (
                <li key={title} className="border-b border-border py-4">
                  <strong className="font-medium text-foreground">{title}</strong> {body}
                </li>
              ))}
            </ul>
            <p>
              Reminders, deposits and automatic messages depend on what your chosen tool supports.
              We confirm that before work begins.
            </p>
          </ServiceSection>
          <ServiceSection
            id="customer-record"
            title="What should a detailing customer record include?"
          >
            <p>
              A useful record lets you answer a returning customer without searching through old
              messages.
            </p>
            <ul className="border-t border-border">
              {RECORD_FIELDS.map((field) => (
                <li key={field} className="border-b border-border py-4">
                  {field}
                </li>
              ))}
            </ul>
            <p>
              You can <InlineLink to="/demo">explore the demo</InlineLink> to see a booking form and
              customer records working together with sample data.
            </p>
          </ServiceSection>
        </>
      }
      trial={{
        title: "Try online booking and a basic CRM free.",
        body: "The free trial sets up a booking system and a basic CRM for your business, together with a landing page. Quotes, integrations and advanced CRM automation are separate from the trial.",
      }}
      faqTitle="Questions about booking and CRM"
      faqs={FAQS}
      closing={{
        title: "Let's review how customers enquire and book.",
        body: "Show us how requests reach you today. We'll review your setup and discuss what could work better for your detailing business.",
      }}
    />
  );
}
