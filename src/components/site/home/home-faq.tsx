import type { CSSProperties } from "react";
import { Plus } from "lucide-react";
import { TextLink } from "@/components/site/primitives";
import { useRevealState } from "@/lib/use-reveal-state";

/**
 * Homepage FAQ. Answers follow the owner-approved policies in docs/decisions.md (Phase 8):
 * no fixed timelines, prices, tool names, excluded countries, service levels or guarantees.
 * The same list feeds the FAQPage JSON-LD in routes/index.tsx, so text and schema always match.
 */
export const HOME_FAQS = [
  {
    question: "Do you only work with auto detailing businesses?",
    answer:
      "Yes. OperantScale works only with auto detailing businesses, from mobile detailers to detailing studios. Everything we set up is shaped around how detailing work is found, quoted and booked.",
  },
  {
    question: "Do you work with detailing businesses outside the United States?",
    answer:
      "Yes. We work remotely with detailing businesses in different countries. Whether we can take on a project depends on what it needs, and on whether the booking, messaging and payment tools involved are available and supported where you operate. We confirm this before any work is agreed.",
  },
  {
    question: "Can you work with the booking or CRM software I already use?",
    answer:
      "That is usually where we start. We look at your current setup first, keep what works and only suggest a change where it clearly helps. What can be connected or automated depends on what your platform supports, so we check that before it goes into the scope.",
  },
  {
    question: "My business runs mostly on Instagram. Where would we start?",
    answer:
      "Often with a booking-focused website or landing page: one place that explains your services and gives people who find you on Instagram a clear way to enquire or book. Instagram stays where people discover your work.",
  },
  {
    question: "Can you automatically capture Instagram DMs?",
    answer:
      "Not by default. It depends on whether your booking or CRM tool supports Instagram messages, on your account's permissions and on how it is set up. We check that before it goes into the scope. Where it isn't supported, a quote or booking link in your bio and replies gives people a clear place to send their details.",
  },
  {
    question: "Do I own my website, accounts and customer data?",
    answer:
      "Yes, wherever possible. Domains and booking, CRM, payment and messaging accounts are set up in your business's name, so access stays with you, and your customer data stays under your control. Ownership, licensing, hosting and handover of the website itself are set out in the written project agreement, so you are not tied to an account we own.",
  },
  {
    question: "Can I update the website myself?",
    answer:
      "It depends on how the site is built. Each proposal states whether a content management system or editing interface is included, so you know before work starts what you will be able to change yourself.",
  },
  {
    question: "How does a project start?",
    answer:
      "With a conversation about your business and how customers find and book you today. We then look at your current setup and prepare a written scope. Once you agree the scope, we implement and test the work, then hand it over. Paid work starts only after the scope is agreed.",
  },
  {
    question: "What affects the price?",
    answer:
      "The number of pages, the booking or quote flow, how many tools need connecting, and how much content you already have. You get the price with the written scope, before any paid work. Third-party tool subscriptions are separate.",
  },
  {
    question: "Are there additional software or messaging fees?",
    answer:
      "There can be. Software subscriptions, domain and hosting charges, SMS and email usage, payment processing fees and advertising budgets may be separate from the cost of our work. Your written scope lists what is included and what you would pay for separately.",
  },
  {
    question: "How long does it take, and how much of my time?",
    answer:
      "It depends on the scope, so the timeline is written into it. Plan for a first conversation, sending your services, prices and photos, and reviewing the work before launch.",
  },
  {
    question: "Can my team use it too?",
    answer:
      "Usually, yes. Many booking and CRM tools support staff accounts and a shared calendar. User limits and permissions depend on the tool, so we check them before choosing.",
  },
  {
    question: "Can customers send photos for a quote?",
    answer:
      "Yes, where the form or booking tool supports uploads. The request can collect the vehicle, its condition and photos so you can quote with fewer messages.",
  },
  {
    question: "What happens after launch?",
    answer:
      "We hand everything over and explain how it works. Ongoing maintenance, further development and marketing are separate pieces of work unless they are part of the agreed scope.",
  },
  {
    question: "Do you guarantee more bookings, leads or rankings?",
    answer:
      "No. Results depend on things outside our control, including your market, your services and how enquiries are handled. We focus on removing what stops people from finding, choosing and booking you, and we are clear about what each piece of work is meant to change.",
  },
] as const;

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Native details/summary: answers are in the server HTML, keyboard accessible, and work without JS. */
export function HomeFaq() {
  const header = useRevealState<HTMLDivElement>();

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 border-t border-border">
      <div className="page-container grid gap-10 py-[var(--section-space)] lg:grid-cols-12 lg:gap-12">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start"
        >
          <p className="fade-item eyebrow" style={d(0)}>
            FAQ
          </p>
          <h2 id="faq-title" className="fade-item mt-5 max-w-[16ch] type-section" style={d(100)}>
            Questions detailing business owners ask.
          </h2>
          <p className="fade-item lede mt-6 max-w-[28rem]" style={d(220)}>
            Something else on your mind? Ask us directly.
          </p>
          <div className="fade-item mt-5" style={d(300)}>
            <TextLink to="/contact">Get a Booking Audit</TextLink>
          </div>
        </div>

        <div className="border-t border-border lg:col-span-8">
          {HOME_FAQS.map((faq) => (
            <details key={faq.question} className="group/faq border-b border-border">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-[1.1875rem] [&::-webkit-details-marker]:hidden">
                <h3>{faq.question}</h3>
                <Plus
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-accent transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-open/faq:rotate-45"
                />
              </summary>
              <p className="max-w-[42rem] pb-7 leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
