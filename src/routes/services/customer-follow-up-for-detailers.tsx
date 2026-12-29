import { createFileRoute } from "@tanstack/react-router";
import { BellRing, CalendarClock, MessageSquareText } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import { ServicePage, serviceSchemas } from "@/components/site/service-page";
import { FollowUpExample, FollowUpHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: follow-ups. Whether anything is sent automatically depends on the chosen platform,
 * so the copy speaks of tracking and reminders, never of automatic SMS or email.
 */

const PATH = "/services/customer-follow-up-for-detailers";
const NAME = "Customer Follow-Up Systems for Auto Detailing Businesses";
const DESCRIPTION =
  "Follow-up systems for auto detailing businesses. Keep track of quotes awaiting a reply, follow-ups that are due and customers to check in with after a service.";
const CRUMB = "Follow-ups & Customer Retention";

const FAQS = [
  {
    question: "Can follow-up reminders be scheduled?",
    answer:
      "Yes. Each follow-up can have a date and a reason, so you can see when it's due. Whether you also get an alert depends on the tool you use.",
  },
  {
    question: "Can you follow up on quotes that haven't received a response?",
    answer:
      "We can set up a clear list of quotes still waiting for a reply and when to check in. Sending those messages automatically depends on your platform and the integrations it supports.",
  },
  {
    question: "Can customers receive aftercare or rebooking messages?",
    answer:
      "Yes, where your chosen tools support it. Some platforms send messages automatically, others remind you to send them. We confirm which applies before work begins.",
  },
] as const;

export const Route = createFileRoute("/services/customer-follow-up-for-detailers")({
  head: () => ({
    ...pageHead({ title: `${NAME} | OperantScale`, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: NAME,
      serviceType: "Customer follow-up setup",
      description: DESCRIPTION,
      crumb: CRUMB,
      faqs: FAQS,
    }),
  }),
  component: FollowUpPage,
});

function FollowUpPage() {
  return (
    <ServicePage
      crumb={CRUMB}
      eyebrow="Quote Follow-ups & Customer Retention"
      title="Keep quotes and customer follow-ups from slipping through."
      intro="Once a quote is sent or a job is finished, the next step is easy to miss. Keep track of quotes awaiting a response, schedule follow-up reminders and organise post-service check-ins, so you know which customers need your attention next."
      cta="Discuss Your Follow-Up Setup"
      secondary={{ label: "See How It Works", to: PATH, hash: "example" }}
      topic="Quote Follow-ups"
      location="service_follow_up"
      visual={<FollowUpHeroVisual />}
      included={[
        {
          Icon: BellRing,
          title: "Quote follow-ups",
          body: "Keep track of quotes sent, customer responses and follow-ups that are due.",
        },
        {
          Icon: MessageSquareText,
          title: "After-service communication",
          body: "Organise aftercare messages, review requests and relevant customer check-ins where supported by the chosen tools.",
        },
        {
          Icon: CalendarClock,
          title: "Customer rebooking reminders",
          body: (
            <>
              Keep track of previous services in your{" "}
              <InlineLink to="/services/booking-and-follow-up-for-detailers">
                booking and customer records
              </InlineLink>
              , and plan appropriate maintenance or repeat-service reminders.
            </>
          ),
        },
      ]}
      example={{
        title: "Follow one quote from sent to answered.",
        body: (
          <>
            Choose a step to see what the customer's record shows and what needs doing next. To
            follow a job from the first request,{" "}
            <InlineLink to="/demo">try the full demo</InlineLink>. For timing and example messages,
            read{" "}
            <InlineLink to="/guides/follow-up-on-detailing-quotes">
              how to follow up on detailing quotes
            </InlineLink>
            .
          </>
        ),
        visual: <FollowUpExample />,
      }}
      trial={{
        title: "Start with the basics: free for seven days.",
        body: "Follow-up systems are a separate service and aren't part of the trial. The trial covers a landing page, an online booking system and a basic CRM, a useful base to add follow-ups to later.",
      }}
      faqTitle="Questions about follow-ups"
      faqs={FAQS}
      closing={{
        title: "Let's see where your customer follow-ups could improve.",
        body: "Tell us how you keep track of quotes and past customers today. We'll review it and discuss what could work better.",
      }}
    />
  );
}
