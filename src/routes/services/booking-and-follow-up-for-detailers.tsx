import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, ClipboardList, UsersRound } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import { ServicePage, serviceSchemas } from "@/components/site/service-page";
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
    question: "Can you work with the booking or CRM tools I already use?",
    answer:
      "Often, yes. We review your current setup first and check what your tools can connect to before adding it to the project scope.",
  },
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
      title="Turn customer enquiries into organised booking requests."
      intro="Give customers a clear way to choose a service, share their vehicle details and request an appointment. Keep the information, customer records and next steps organised in one place."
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
              Review new requests, manage appointment information and keep track of the next action,
              including{" "}
              <InlineLink to="/services/customer-follow-up-for-detailers">
                quote follow-ups and customer reminders
              </InlineLink>
              .
            </>
          ),
        },
      ]}
      example={{
        title: "One request, seen from both sides.",
        body: "A customer asks about ceramic coating. Everything they enter arrives in the shop's dashboard as one record.",
        visual: <BookingExample />,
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
