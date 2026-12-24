import { createFileRoute } from "@tanstack/react-router";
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
 * Service page: booking, CRM and follow-up. Copy approved by the owner (Phase 8) and written
 * to the rules in docs/content/plan.md: OperantScale sets up third-party tools and owns no
 * platform; no tool names; features depend on the chosen platform; no timelines, reply
 * times, guarantees or results.
 */

const PATH = "/services/booking-and-follow-up-for-detailers";
const TITLE = "Booking & CRM Setup for Detailing Businesses | OperantScale";
const DESCRIPTION =
  "We set up booking, CRM and follow-up for detailing businesses, so calls, DMs and web enquiries have a clear route to a booking. Works with your tools.";
const H1 = "Booking, CRM and follow-up for detailing businesses";
const CRUMB = "Booking and follow-up";
const TOPIC = "Booking Systems";
const LOCATION = "service_booking";

const LOSSES = [
  {
    title: "A call during a job",
    body: "You're halfway through a paint correction and the phone rings. By the time you call back, they've booked someone else.",
  },
  {
    title: "A quote that goes quiet",
    body: "You send a ceramic coating price by DM. The customer means to reply, and doesn't. Nobody follows up.",
  },
  {
    title: "Details in five places",
    body: "Bookings in a calendar, vehicle notes in your phone, customer numbers in your messages. Finding last year's customer takes longer than it should.",
  },
  {
    title: "No reason to come back",
    body: "A customer had a great detail in spring and never hears from you again, even when your diary is empty in winter.",
  },
] as const;

const FLOW = [
  {
    title: "Found",
    body: "A customer finds you on Google, Instagram, through a referral or on your website.",
  },
  {
    title: "Contact",
    body: "They get in touch by phone, website form, Instagram or Facebook message, or text.",
  },
  {
    title: "Captured",
    body: "The enquiry lands in one place, with their name, contact details, vehicle and the service they asked about.",
  },
  {
    title: "Reply",
    body: "They get a reply that fits the request: an acknowledgement, a text back after a missed call, or a quote form for coating and correction work, depending on what your tools support.",
  },
  {
    title: "Booked",
    body: "The job is booked, straight into a time slot for fixed-price services, or after a quote and, where you take them, a deposit.",
  },
  {
    title: "Reminders",
    body: "Reminders and follow-ups go out: before the appointment, on quotes that went quiet, and with aftercare after the job.",
  },
  {
    title: "Return",
    body: "The relationship continues with review requests, maintenance reminders and messages to past customers before quieter months.",
  },
] as const;

const HANDOFFS = [
  {
    title: "At intake",
    body: "Vehicle, condition photos and the agreed service sit on the job record, not in one person's phone.",
  },
  {
    title: "On the schedule",
    body: "Each job has a bay, a person and enough time, including cure time for coatings.",
  },
  {
    title: "At the handover",
    body: "Notes and add-ons travel with the job, so the next person does not have to ask.",
  },
  {
    title: "After collection",
    body: "Aftercare, the review request and the next check-up are set before the car is forgotten.",
  },
] as const;

const SETUP = [
  {
    title: "Online booking",
    body: "Bookable services and packages, time slots that allow for travel on mobile work, and deposits where your booking tool supports them.",
  },
  {
    title: "Quote requests",
    body: "Forms that collect the vehicle, its condition and photos before you price coatings, correction or PPF.",
  },
  {
    title: "Customer and vehicle records",
    body: "One record per customer with vehicles, past jobs and notes, in a CRM or booking tool that suits you.",
  },
  {
    title: "Missed-call text back",
    body: "A text to callers you couldn't answer, with a link to book or request a quote, where your phone setup supports it.",
  },
  {
    title: "Replies and follow-ups",
    body: "Confirmation messages, reminders before the appointment and follow-ups on open quotes.",
  },
  {
    title: "After the job",
    body: "Aftercare messages, review requests and maintenance reminders, for example a coating check-up.",
  },
  {
    title: "Reactivation",
    body: "Messages to past customers before your quieter months.",
  },
  {
    title: "Connections",
    body: "Your website, Instagram link, booking tool, calendar, email and text messages working together, as far as each platform allows.",
  },
] as const;

const AUDIENCE = [
  {
    title: "Mobile detailers",
    body: "Calls and texts while on the road; booking that allows for travel between jobs.",
  },
  {
    title: "Detailing studios",
    body: "Several bays or staff; one calendar and clear job details.",
  },
  {
    title: "Ceramic coating and PPF specialists",
    body: "Higher-value jobs that start with a quote; follow-up on quotes and long-term aftercare.",
  },
  {
    title: "Owners handling everything by hand",
    body: "Bookings in DMs and notes; a simple, reliable starting setup.",
  },
  {
    title: "Businesses already using booking or CRM software",
    body: "The tool is there but half set up, or the team doesn't use it consistently.",
  },
] as const;

const PROCESS = [
  {
    title: "Conversation",
    body: "We talk through how enquiries reach you today and where they get stuck.",
  },
  {
    title: "Your current setup",
    body: "We look at the tools, messages and booking steps you use now.",
  },
  {
    title: "Written scope",
    body: "You get a written scope: what we'll set up, which tools, and what we need from you.",
  },
  {
    title: "Agreement",
    body: "We agree the work before any paid work begins.",
  },
  {
    title: "Set-up and testing",
    body: "We configure the tools, messages and connections, and test them with real scenarios.",
  },
  {
    title: "Handover",
    body: "We walk you and your team through it and explain how it works. Ongoing support and changes are separate unless they are in the scope.",
  },
] as const;

const EXAMPLES = [
  {
    title: "Example: a mobile detailer",
    body: "A call comes in at 11:00 during a job. The caller gets a text with a link to book a maintenance wash. They choose Thursday at 2:00, a reminder goes out the day before, and a review request follows after the job.",
  },
  {
    title: "Example: a coating studio",
    body: "A customer asks about ceramic coating on Instagram and is sent a short quote form for the vehicle, paint condition and photos. The studio sends the quote. If there's no reply after a few days, a polite follow-up goes out. After the coating, an aftercare message is sent and a check-up reminder is set for later.",
  },
] as const;

const FAQS = [
  {
    question: "Do you build your own booking or CRM software?",
    answer:
      "No. We set up and connect existing tools that suit your business, and we design the messages and steps around them.",
  },
  {
    question: "I already use booking software. Can you still help?",
    answer:
      "Yes. Many businesses have a tool that isn't fully set up. We start with what you have and only suggest a change if it can't do what you need.",
  },
  {
    question: "Can it work for a mobile detailing business?",
    answer:
      "Yes. Booking can allow for travel time between jobs and the areas you cover, where your booking tool supports it, and replies can be handled while you're on the road.",
  },
  {
    question: "Can customers pay a deposit when they book?",
    answer:
      "Many booking tools support deposits. Whether we set them up depends on the tool you use, the payment options available where you operate and how you want to take payment.",
  },
  {
    question: "What happens to missed calls?",
    answer:
      "Where your phone setup and tools support it, a caller you couldn't answer gets a text with a link to book or request a quote. This needs a phone number that can send texts, and options vary by country and provider, so we check what works for your business first.",
  },
  {
    question: "Who owns the customer data?",
    answer:
      "You do. Booking, CRM, payment and messaging accounts are opened in your business's name wherever possible, and your customer data stays under your control.",
  },
] as const;

export const Route = createFileRoute("/services/booking-and-follow-up-for-detailers")({
  head: () => ({
    ...pageHead({ title: TITLE, description: DESCRIPTION, path: PATH }),
    scripts: serviceSchemas({
      path: PATH,
      name: "Booking, CRM and follow-up setup for detailing businesses",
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
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <ServiceHero
          crumb={CRUMB}
          eyebrow="Booking & follow-up"
          title={H1}
          intro="Most enquiries arrive while you're working on a car. We set up the route from first message to booked job, and the follow-up after it, so fewer enquiries go unanswered and more customers come back. We work with booking and CRM tools that fit your business; we don't lock you into software of our own."
          actions={
            <>
              <ButtonLink
                to="/contact"
                topic={TOPIC}
                arrow
                track={{ name: "talk_booking_setup", location: `${LOCATION}_hero` }}
              >
                Talk about your booking setup
              </ButtonLink>
              <ButtonLink to={PATH} hash="how-it-works" variant="secondary">
                See how it works
              </ButtonLink>
            </>
          }
        />

        <Section labelledBy="losses-title">
          <SectionHeader
            id="losses-title"
            eyebrow="The problem"
            title="Where enquiries get lost"
            intro="Most detailing businesses don't lose customers because of their work. They lose them between the first message and the booking."
          />
          <CardGrid items={LOSSES} />
        </Section>

        <Section labelledBy="flow-title" id="how-it-works">
          <SectionHeader
            id="flow-title"
            eyebrow="How it works"
            title="How the booking and follow-up flow works"
            intro="Every detailing business is set up differently. This is the flow we design around, adjusted to how you work."
          />
          <ol className="mt-12 grid gap-2 md:mt-16 lg:grid-cols-7">
            {FLOW.map((step, index) => (
              <li key={step.title} className="rounded-xl border border-border bg-card p-4">
                <p className="text-[0.8125rem] font-medium text-accent">{index + 1}</p>
                <h3 className="mt-1 font-medium">{step.title}</h3>
              </li>
            ))}
          </ol>
          <div className="mt-6 border-b border-border">
            {FLOW.map((step) => (
              <details key={step.title} className="border-t border-border">
                <summary className="flex min-h-12 cursor-pointer items-center font-medium">
                  {step.title}: what happens
                </summary>
                <p className="pb-4 text-muted-foreground">{step.body}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section labelledBy="setup-title">
          <SectionHeader
            id="setup-title"
            eyebrow="Scope"
            title="What we set up"
            intro="Which of these we set up, and how much runs automatically, depends on your business and on what the platform you choose supports. We confirm that before it goes into the scope."
          />
          <DefinitionGrid items={SETUP} />
        </Section>

        <Section labelledBy="studio-title">
          <SectionHeader
            id="studio-title"
            eyebrow="Studios and shops"
            title="Handoffs when more than one person touches the job"
            intro="Depends on what your platform supports."
          />
          <CardGrid items={HANDOFFS} />
        </Section>

        <Section labelledBy="tools-title">
          <SplitText
            id="tools-title"
            eyebrow="Your tools, your accounts"
            title="Built around the tools you choose"
          >
            <p>
              We are not a software company and we don't sell a platform of our own. We set up and
              connect booking and CRM tools that suit your business, and design the messages and
              steps around them.
            </p>
            <p>
              If you already use one, we start there and fix what isn't working before suggesting
              anything new. What can be connected or automated depends on what each platform
              supports, so we check that first.
            </p>
            <p className="text-foreground">
              Accounts are opened in your business's name wherever possible, and your customer data
              stays under your control.
            </p>
            <div>
              <TextLink to="/services/website-design-for-detailers">
                See website design for detailers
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
            title="How a project runs"
            intro="A written scope comes before any paid work, so you know what will be set up and what we need from you."
          />
          <StepGrid steps={PROCESS} label="Step" columns={3} />
          <div className="mt-10">
            <ButtonLink
              to="/contact"
              topic={TOPIC}
              arrow
              track={{ name: "talk_booking_setup", location: `${LOCATION}_process` }}
            >
              Talk about your booking setup
            </ButtonLink>
          </div>
        </Section>

        <Section labelledBy="examples-title">
          <SectionHeader
            id="examples-title"
            eyebrow="Examples, not client results"
            title="What a setup can look like"
            intro="Two illustrations of a booking and follow-up flow, where the tools involved support each step. They are examples, not results from client projects."
          />
          <ExampleCards items={EXAMPLES} />
        </Section>

        <FaqSection title="Questions about booking and follow-up" faqs={FAQS} />

        <ClosingCta
          title="Tell us how enquiries reach you today."
          body="Share how you take bookings now and what isn't working. We'll come back with honest next steps, even if that means keeping what you already have."
          cta="Talk about your booking setup"
          topic={TOPIC}
          location={`${LOCATION}_final`}
        />
      </main>
      <SiteFooter />
    </>
  );
}
