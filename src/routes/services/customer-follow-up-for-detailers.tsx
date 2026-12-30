import { createFileRoute } from "@tanstack/react-router";
import { BellRing, CalendarClock, MessageSquareText } from "lucide-react";
import { InlineLink } from "@/components/site/primitives";
import {
  ComparisonTable,
  ServicePage,
  ServiceSection,
  serviceSchemas,
} from "@/components/site/service-page";
import { FollowUpExample, FollowUpHeroVisual } from "@/components/site/service-visuals";
import { pageHead } from "@/lib/seo";

/*
 * Service page: follow-ups. Whether anything is sent automatically depends on the chosen platform,
 * so the copy speaks of tracking and reminders, never of automatic SMS or email.
 */

const PATH = "/services/customer-follow-up-for-detailers";
const NAME = "Quote Follow-Up Systems for Auto Detailing Businesses";
const DESCRIPTION =
  "Quote follow-up and rebooking systems for auto detailers. See which quotes need a reply, when to check in after a job and which customers are due back.";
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

/** The moments worth following up, and what makes each one work. */
const MOMENTS = [
  {
    aspect: "Open quote",
    first: "Which quotes have no answer, and when you last wrote",
    second: "A short message that answers a likely question or offers a time",
  },
  {
    aspect: "Finished job",
    first: "What was done and any aftercare the customer needs",
    second: "A check-in, care advice and a request for an honest review",
  },
  {
    aspect: "Maintenance",
    first: "The last service and when a repeat visit makes sense",
    second: "A reminder that names the vehicle and the service",
  },
  {
    aspect: "Quiet customer",
    first: "Past customers with no recent visit",
    second: "One relevant message, if they agreed to hear from you",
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
      title="Quote follow-up and rebooking for detailing businesses"
      intro="See which quotes are waiting for an answer, which customers to check in with and who is due back. Each one has a date and a next step, so it doesn't depend on memory."
      cta="Discuss your follow-ups"
      secondary={{ label: "See an example", to: PATH, hash: "example" }}
      interest="follow-ups"
      location="service_follow_up"
      visual={<FollowUpHeroVisual />}
      problem={{
        title: "The quote was sent. Then the day got busy.",
        body: "When you are polishing a car, nobody is checking who hasn't replied. Silence doesn't always mean no, and a finished job is rarely the last one a customer needs.",
        outcomes: [
          "No open quote is forgotten without a decision",
          "Customers hear from you after the work, not only before it",
          "Repeat visits are planned instead of hoped for",
        ],
      }}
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
      afterExample={
        <ServiceSection id="what-to-follow-up" title="Which customers should you follow up with?">
          <p>
            Four moments cover most detailing businesses. The right timing depends on the service
            and on what the customer agreed to receive.
          </p>
          <ComparisonTable
            caption="Moments to follow up, what to keep track of and what to send"
            columns={["What to keep track of", "What to send"]}
            rows={MOMENTS}
          />
          <p>
            Rules on marketing messages differ between countries. Our{" "}
            <InlineLink to="/guides/follow-up-on-detailing-quotes">
              guide to following up on quotes
            </InlineLink>{" "}
            explains the basics and links to official sources.
          </p>
        </ServiceSection>
      }
      steps={{
        title: "How do we set up your follow-ups?",
        items: [
          {
            title: "Find the gaps",
            body: "We look at how you track quotes and past customers today, and where they get lost.",
          },
          {
            title: "Agree the plan",
            body: "You decide which moments matter, how long to wait and when to stop.",
          },
          {
            title: "Set it up",
            body: "We build the lists, reminders and message drafts in the agreed tools.",
          },
          {
            title: "Adjust",
            body: "We test it with you and change the timing or wording that doesn't feel right.",
          },
        ],
      }}
      limits={{
        items: [
          "Automatic texts or emails where your platform doesn't support them",
          "Buying contact lists or messaging people who haven't agreed to it",
          "Legal advice on messaging rules in your country",
          "In the free trial: follow-up systems are a separate service",
        ],
        note: (
          <>
            Follow-ups need customer records to work from. If yours are spread across messages and
            notebooks, start with{" "}
            <InlineLink to="/services/booking-and-follow-up-for-detailers">
              booking and CRM setup
            </InlineLink>
            . A basic CRM is part of the free trial.
          </>
        ),
      }}
      faqTitle="Questions about follow-ups"
      faqs={FAQS}
      closing={{
        title: "Let's give every quote a next step.",
        body: "Tell us how you keep track of quotes and past customers today. We'll review it and reply by email.",
      }}
    />
  );
}
