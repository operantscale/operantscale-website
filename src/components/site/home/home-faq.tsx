import { type CSSProperties } from "react";
import { FaqList } from "@/components/site/faq-list";
import { TextLink } from "@/components/site/primitives";
import { useRevealState } from "@/lib/use-reveal-state";

/**
 * Homepage FAQ, owner's copy. It stays within the policies in docs/decisions.md: no fixed
 * timelines, prices, tool names, service levels or guarantees.
 * The same list feeds the FAQPage JSON-LD in routes/index.tsx, so text and schema always match.
 */
export const HOME_FAQS = [
  {
    question: "What do you build for auto detailing businesses?",
    answer:
      "Websites, online booking, quote request forms and customer-management systems. We can also help with follow-ups, local search visibility and connecting the tools you already use.",
  },
  {
    question: "Can customers request quotes and appointments through my website?",
    answer:
      "Yes. Customers can choose a service, add their vehicle details, upload photos and pick a preferred time. You can review each request before confirming a quote or appointment.",
  },
  {
    question: "Can I try it before I commit?",
    answer:
      "Yes. We offer a 7-day free trial of a landing page, an online booking system and a basic CRM set up for your business. The seven days start when your setup is ready, and you don't have to continue afterwards.",
  },
  {
    question: "Can you work with the booking or CRM tools I already use?",
    answer:
      "Often, yes. We review your current setup first, keep what works, and check what your tools can connect to before adding it to the project scope.",
  },
  {
    question: "How much does a project cost?",
    answer:
      "It depends on the pages, booking setup and integrations you need. You get a written scope and price before any paid work begins. Third-party subscriptions and usage fees are separate.",
  },
  {
    question: "Do I own my website, accounts and customer data?",
    answer:
      "Your business should keep control of its domain, accounts and customer data. Website licensing, hosting, access and handover are set out in the project agreement before work begins.",
  },
  {
    question: "How long does a project take, and what happens after launch?",
    answer:
      "The timeline depends on the agreed scope and feedback. We plan, build and test, and you review everything before launch. Ongoing maintenance can be arranged separately.",
  },
] as const;

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function HomeFaq() {
  const header = useRevealState<HTMLDivElement>();

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 border-t border-border">
      <div className="page-container grid gap-9 py-[var(--section-space)] lg:grid-cols-12 lg:gap-12">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start"
        >
          <p
            className="fade-item mb-4 flex items-center gap-2.5 text-[0.6875rem] font-medium tracking-[0.07em] text-frame uppercase sm:text-[0.75rem] sm:tracking-[0.14em]"
            style={d(0)}
          >
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
            FAQ · Before getting started
          </p>
          <h2 id="faq-title" className="fade-item max-w-[15ch] type-section" style={d(100)}>
            Good questions. Straight answers.
          </h2>
          <p className="fade-item lede mt-5 max-w-[27rem] text-pretty" style={d(220)}>
            From what we build to project costs and ongoing support, here's what to know before
            working with OperantScale.
          </p>
        </div>

        <div className="lg:col-span-7">
          <FaqList faqs={HOME_FAQS} />

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div>
              <h3 className="text-[1.0625rem] font-medium tracking-[-0.01em]">
                Still have a question?
              </h3>
              <p className="mt-1 max-w-[26rem] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
                Tell us how you currently handle your website, enquiries and bookings. We'll discuss
                what could work better for your business.
              </p>
            </div>
            <div className="relative shrink-0 [&_a]:after:absolute [&_a]:after:-inset-x-1 [&_a]:after:-inset-y-3">
              <TextLink to="/contact">Request a Booking Audit</TextLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
