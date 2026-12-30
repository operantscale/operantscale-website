import { FaqList } from "@/components/site/faq-list";
import { TextLink } from "@/components/site/primitives";

/**
 * Homepage FAQ: the free trial and what sits outside it. It stays within the policies in
 * docs/decisions.md: no fixed timelines, prices, service levels or guarantees.
 * The same list feeds the FAQPage JSON-LD in routes/index.tsx, so text and schema always match.
 */
export const HOME_FAQS = [
  {
    question: "What is included in the free trial?",
    answer:
      "Three things, set up for your business: a professional landing page, an online booking system and a basic CRM dashboard for customer records, booking requests and their statuses.",
  },
  {
    question: "How does the 7-day free trial work?",
    answer:
      "You apply, we review your details and contact you, and we prepare your setup. You then use it free for seven days. The seven days begin when the setup is ready, not when you apply.",
  },
  {
    question: "Is payment required?",
    answer:
      "Not for the trial. We don't ask for payment details when you apply, and no payment is taken during the seven days.",
  },
  {
    question: "Do I need an existing website?",
    answer:
      "No. The trial includes a landing page. If you already have a website or social profiles, we look at them to understand your business.",
  },
  {
    question: "What happens after the trial?",
    answer:
      "Before it ends, we explain your options, including what continuing would involve and any cost. You decide what to do next.",
  },
  {
    question: "Are SEO and additional services included?",
    answer:
      "No. Local SEO, Google Business Profile work, advanced follow-ups and custom work are separate. Tell us if you're interested when you apply, and we'll agree the scope and price in writing before any paid work begins.",
  },
  {
    question: "Do I need to continue after seven days?",
    answer: "No. Applying or using the trial does not oblige you to continue.",
  },
] as const;

export function HomeFaq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
      <div className="page-container grid gap-7 pt-[var(--section-space)] pb-[calc(var(--section-space)*0.3)] lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="faq-title" className="max-w-[14ch] type-section">
            Common questions
          </h2>
          <p className="mt-4 max-w-[24rem] text-pretty text-muted-foreground">
            Something else on your mind? Send us an email and we'll answer it.
          </p>
          <TextLink to="/contact" className="mt-2 min-h-11">
            Contact OperantScale
          </TextLink>
        </div>
        <div className="lg:col-span-8">
          <FaqList faqs={HOME_FAQS} numbered={false} />
        </div>
      </div>
    </section>
  );
}
