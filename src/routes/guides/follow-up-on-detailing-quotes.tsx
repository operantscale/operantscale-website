import { createFileRoute } from "@tanstack/react-router";
import { GuidePage, LeadList, type GuideSection } from "@/components/site/guide-page";
import { InlineLink } from "@/components/site/primitives";
import { ComparisonTable } from "@/components/site/service-page";
import { DemoFigure } from "@/components/site/service-visuals";
import { FOLLOW_UP_GUIDE, guideHead } from "@/lib/guides";

/*
 * Guide: quote follow-ups. The timing is our suggestion and is labelled that way; there is no data
 * behind it. The Canada and UK statements come from the CRTC and ICO pages in SOURCES, checked
 * 2026-12-29.
 */

const MESSAGES = [
  {
    title: "A day or two after the quote",
    body: "Hi Sam, just checking that the quote for your Model 3 reached you. Is there anything you would like me to explain about the coating or the preparation?",
  },
  {
    title: "About a week later",
    body: "Hi Sam, I have space on Thursday 14 or Tuesday 19 if you would like to go ahead with the interior detail. Would either day suit you?",
  },
  {
    title: "The last message",
    body: "Hi Sam, I will close this quote for now so I am not filling your inbox. If you want to pick it up later, reply here and I will check the price and the next free date.",
  },
  {
    title: "When they say the price is too high",
    body: "Thanks for telling me. If it helps, we could do the paint correction now and leave the coating for later. Would you like a price for that on its own?",
  },
] as const;

const BY_HAND_OR_AUTOMATIC = [
  {
    aspect: "Works well for",
    first: "Coatings, correction, PPF and other larger jobs",
    second: "Simple reminders that are the same for everyone",
  },
  {
    aspect: "Main strength",
    first: "You can answer the customer's real question",
    second: "It still goes out when you are busy with a car",
  },
  {
    aspect: "Main risk",
    first: "It is forgotten in a busy week",
    second: "It keeps sending after the customer has already replied",
  },
  {
    aspect: "What you need",
    first: "A list with a date for each next step",
    second: "A tool that stops when someone replies, books or says no",
  },
] as const;

const SECTIONS: readonly GuideSection[] = [
  {
    id: "why-quiet",
    title: "Why do detailing quotes go quiet?",
    body: (
      <>
        <p>
          No reply does not always mean no. The customer may be comparing prices, waiting for
          payday, unsure what the coating does, or may have simply lost your message under twenty
          others.
        </p>
        <p>
          You cannot tell which one it is until you ask. That is the real purpose of a follow-up: to
          find out what is stopping them, not to repeat the price.
        </p>
      </>
    ),
  },
  {
    id: "the-quote",
    title: "What should the quote itself say?",
    body: (
      <>
        <p>
          A clear quote needs less chasing. Before you follow up, check that yours included these
          points:
        </p>
        <LeadList
          items={[
            {
              title: "The vehicle and the service.",
              body: "So the customer can see you priced their car and not a general package.",
            },
            {
              title: "What is included and what is not.",
              body: "Especially preparation, polishing stages and aftercare.",
            },
            {
              title: "The price and how long it is valid.",
              body: "Say if it can change after you inspect the vehicle.",
            },
            {
              title: "How long the work takes.",
              body: "Customers need to plan how they will manage without the car.",
            },
            {
              title: "How to accept.",
              body: "One simple step, such as replying with a preferred day.",
            },
          ]}
        />
      </>
    ),
  },
  {
    id: "when",
    title: "When should you follow up?",
    body: (
      <>
        <p>
          This is a sensible starting point, not a rule. Move the dates closer together if you book
          only a few days ahead.
        </p>
        <LeadList
          items={[
            {
              title: "Same day:",
              body: "send the quote, and say when you will check in.",
            },
            {
              title: "After one or two days:",
              body: "ask if it arrived and if anything is unclear.",
            },
            {
              title: "After about a week:",
              body: "offer one or two real dates.",
            },
            {
              title: "After two or three weeks:",
              body: "send a short last message and close the quote.",
            },
          ]}
        />
        <p>
          Speed matters most at the beginning. While you are working on a car, someone else may be
          answering the same customer. If you cannot price the job yet, a short reply that says when
          you will is better than silence.
        </p>
      </>
    ),
  },
  {
    id: "messages",
    title: "What can you say?",
    body: (
      <>
        <p>
          Give each message a reason and one easy question. These are examples to change into your
          own words:
        </p>
        <div className="space-y-4">
          {MESSAGES.map(({ title, body }) => (
            <figure key={title} className="rounded-2xl border border-border bg-card p-5">
              <figcaption className="text-[0.875rem] font-medium text-foreground">
                {title}
              </figcaption>
              <blockquote className="mt-2">
                <p>{body}</p>
              </blockquote>
            </figure>
          ))}
        </div>
        <p>
          Avoid false deadlines and automatic discounts. If you lower the price every time someone
          goes quiet, customers learn to wait.
        </p>
      </>
    ),
  },
  {
    id: "coatings",
    title: "How are ceramic coating quotes different?",
    body: (
      <>
        <p>
          The price often depends on paint condition, which photos may not show. That creates two
          different waiting stages, and it helps to keep them apart:
        </p>
        <LeadList
          items={[
            {
              title: "Waiting for an inspection.",
              body: "The next step is to agree a day to see the vehicle.",
            },
            {
              title: "Waiting for a decision.",
              body: "The customer has the final price, so the next step is to answer questions or offer a date.",
            },
          ]}
        />
        <p>
          Many questions are about value. Explain in plain words what the preparation involves, what
          the coating will not do, and how the vehicle should be washed afterwards.
        </p>
      </>
    ),
  },
  {
    id: "by-hand-or-automatic",
    title: "Should you follow up by hand or automatically?",
    body: (
      <>
        <p>
          Start by hand until you know which messages get replies. Then automate the simple ones, if
          your tools support it.
        </p>
        <ComparisonTable
          caption="Following up by hand compared with automatic follow-ups"
          columns={["By hand", "Automatic"]}
          rows={BY_HAND_OR_AUTOMATIC}
        />
      </>
    ),
  },
  {
    id: "permission",
    title: "Do you need permission to send messages?",
    body: (
      <>
        <p>
          Often, yes, for marketing messages. The rules depend on the country, so check yours before
          you send offers or automate anything. Two examples:
        </p>
        <LeadList
          items={[
            {
              title: "Canada.",
              body: "The regulator says an inquiry can count as implied consent for six months. Commercial messages must also identify you and include a way to unsubscribe.",
            },
            {
              title: "United Kingdom.",
              body: "The regulator says you will often need specific consent for marketing messages people did not ask for. Information someone specifically requested is treated differently.",
            },
          ]}
        />
        <p>
          Wherever you work, stop when someone asks you to. This is general information, not legal
          advice.
        </p>
      </>
    ),
  },
  {
    id: "track",
    title: "What should you keep track of?",
    body: (
      <>
        <p>
          A spreadsheet is enough to begin with. For each quote, record the customer and vehicle,
          the service, the amount, the date you sent it, the next step with its date, and the
          result.
        </p>
        <p>
          When a quote is lost, note why. After a few months you can see if the problem is price,
          slow replies, unclear packages or enquiries from outside your area.
        </p>
        <DemoFigure
          title="Tasks & Reminders"
          shot={{
            name: "app-follow-ups",
            alt: "Task list in our CRM demo showing overdue and upcoming follow-ups, each with a customer and the next action",
            width: 1600,
            height: 1000,
          }}
          phone={{ width: 702, height: 1440 }}
          caption="The follow-up list in our CRM demo, with sample data. Every open quote has a next step and a date."
        />
        <p>
          You can <InlineLink to="/demo/crm/follow-ups">open this list in the demo</InlineLink> and
          try it. If you'd rather not build it yourself, see how we set up{" "}
          <InlineLink to="/services/customer-follow-up-for-detailers">
            quote follow-up systems for detailers
          </InlineLink>
          .
        </p>
      </>
    ),
  },
];

const SOURCES = [
  {
    label: "CRTC: Canada's Anti-Spam Legislation, guidance on implied consent",
    href: "https://crtc.gc.ca/eng/com500/guide.htm",
  },
  {
    label: "ICO (UK): Electronic and telephone marketing",
    href: "https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/",
  },
] as const;

export const Route = createFileRoute("/guides/follow-up-on-detailing-quotes")({
  head: () => guideHead(FOLLOW_UP_GUIDE),
  component: FollowUpGuidePage,
});

function FollowUpGuidePage() {
  return (
    <GuidePage
      guide={FOLLOW_UP_GUIDE}
      answer="Check in one or two days after you send the quote, offer a real date about a week later, then send one short closing message. Give every message a reason, ask one easy question, and stop when the customer says no."
      sections={SECTIONS}
      sources={SOURCES}
      service={{
        label: "Customer follow-up systems",
        to: "/services/customer-follow-up-for-detailers",
        body: "We set up quote tracking, reminders and after-service check-ins around the tools a detailing business uses.",
      }}
      closing={{
        title: "Losing track of quotes?",
        body: "Tell us how you send and track quotes today. We'll review it and discuss a simpler way to see what needs a reply.",
        cta: "Discuss your follow-ups",
        interest: "follow-ups",
        location: "guide_follow_up_final",
      }}
    />
  );
}
