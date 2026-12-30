import { FaqList } from "@/components/site/faq-list";
import { TextLink } from "@/components/site/primitives";

/**
 * Homepage FAQ: who we work with, the trial and what sits outside it. The trial page answers the
 * rest. It stays within the policies in
 * docs/decisions.md: no fixed timelines, prices, service levels or guarantees.
 * The same list feeds the FAQPage JSON-LD in routes/index.tsx, so text and schema always match.
 */
export const HOME_FAQS = [
  {
    question: "Who does OperantScale work with?",
    answer:
      "Only auto detailing businesses: mobile detailers, studios, and ceramic coating or paint correction specialists. We work remotely and in English, so you don't need to be near us.",
  },
  {
    question: "Do I need an existing website?",
    answer:
      "No. The free trial includes a landing page. If you already have a website or social profiles, we look at them to understand your business.",
  },
  {
    question: "Do I pay anything for the free trial?",
    answer:
      "No. We don't ask for payment details when you apply, and no payment is taken during the seven days.",
  },
  {
    question: "What happens after the seven days?",
    answer:
      "Before they end, we explain your options, including what continuing would involve and any cost. You decide what to do next, and you don't have to continue.",
  },
  {
    question: "Does the trial include SEO or follow-ups?",
    answer:
      "No. Local SEO, Google Business Profile work, advanced follow-ups and custom work are separate services. You can tell us you're interested when you apply.",
  },
  {
    question: "How much do the other services cost?",
    answer:
      "It depends on the scope, such as the number of pages or the tools to connect. You get the scope and price in writing before any paid work begins.",
  },
] as const;

export function HomeFaq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 border-t border-border">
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
