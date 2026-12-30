import { useState } from "react";
import { cn } from "@/lib/utils";

export type Faq = { readonly question: string; readonly answer: string };

/**
 * One answer open at a time, all closed at first so nothing shifts on load. Answers are always in
 * the server HTML; a closed one is collapsed and hidden from screen readers and the tab order.
 */
export function FaqList({ faqs, numbered = true }: { faqs: readonly Faq[]; numbered?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <noscript>
        <style>
          {
            ".faq-answer{grid-template-rows:1fr!important;visibility:visible!important}.faq-answer p{opacity:1!important}"
          }
        </style>
      </noscript>
      <ol className="border-t border-border">
        {faqs.map(({ question, answer }, index) => {
          const expanded = open === index;
          return (
            <li key={question} className="border-b border-border">
              <h3>
                <button
                  type="button"
                  id={`faq-question-${index}`}
                  aria-expanded={expanded}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpen(expanded ? null : index)}
                  className="group flex w-full items-center gap-3 rounded-sm py-4 text-left transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-5 sm:py-5"
                >
                  {numbered && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-5 shrink-0 text-[0.8125rem] font-medium tabular-nums transition-colors duration-200 group-hover:text-accent",
                        expanded ? "text-accent" : "text-muted-foreground",
                      )}
                    >
                      {`0${index + 1}`}
                    </span>
                  )}{" "}
                  <span className="flex-1 text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] text-pretty md:text-[1.1875rem]">
                    {question}
                  </span>
                  {/* Plus that folds into a minus. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-300 group-hover:border-accent",
                      expanded ? "border-accent bg-accent text-accent-foreground" : "text-accent",
                    )}
                  >
                    <span className="h-[1.5px] w-3 rounded-full bg-current" />
                    <span
                      className={cn(
                        "absolute h-3 w-[1.5px] rounded-full bg-current transition-[rotate,scale] duration-300 ease-[var(--ease-out)]",
                        expanded && "scale-y-0 rotate-90",
                      )}
                    />
                  </span>
                </button>
              </h3>
              <div
                id={`faq-answer-${index}`}
                className={cn(
                  "faq-answer grid transition-[grid-template-rows,visibility] duration-[400ms] ease-[var(--ease-out)]",
                  expanded ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <p
                    className={cn(
                      "max-w-[40rem] pt-1 pb-6 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground transition-opacity duration-300 sm:pr-12 md:text-[1rem]",
                      numbered && "sm:pl-10",
                      !expanded && "opacity-0",
                    )}
                  >
                    {answer}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
