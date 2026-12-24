import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotionSafe } from "@/lib/motion";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRevealState } from "@/lib/use-reveal-state";

const STEPS = [
  {
    title: "Understand",
    body: "We learn how you get enquiries, book jobs and follow up today.",
    you: "A first conversation, plus your services, prices and photos.",
  },
  {
    title: "Plan",
    body: "We turn that into a written plan: what gets built, and why.",
    you: "Read and approve the written scope and timeline.",
  },
  {
    title: "Build",
    body: "We build the pages, booking flow and follow-up steps in that plan.",
    you: "Answer questions as they come up, then review before launch.",
  },
  {
    title: "Improve",
    body: "We adjust the system to how your customers actually book.",
    you: "Tell us what gets stuck once real customers use it.",
  },
] as const;

const LAST = STEPS.length - 1;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** How many steps the rail has reached at a given scroll progress (0 to 1). */
function stepsReached(progress: number) {
  return progress <= 0.02 ? 0 : Math.min(STEPS.length, Math.floor(progress * LAST + 0.08) + 1);
}

/** Phone rail between step `index` and the next one; fills as the reader passes it. */
function MobileSegment({
  progress,
  index,
  full,
}: {
  progress: MotionValue<number>;
  index: number;
  full: boolean;
}) {
  const fill = useTransform(progress, [index / LAST, (index + 1) / LAST], [0, 1]);
  return (
    <span
      aria-hidden="true"
      className="absolute top-5 bottom-0 left-[0.4375rem] w-px bg-border lg:hidden"
    >
      <motion.span
        className="absolute inset-y-0 left-1/2 w-[2px] origin-top -translate-x-1/2 bg-accent"
        style={{ scaleY: full ? 1 : fill }}
      />
    </span>
  );
}

/**
 * Four-step process. The rail is tied to scroll: it fills as the reader moves through the
 * section and each step lights up when the line reaches it. Reduced motion shows it complete.
 */
export function HomeProcess() {
  const header = useRevealState<HTMLDivElement>();
  const list = useRevealState<HTMLOListElement>(0.15);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: list.ref, offset: ["start 0.8", "end 0.6"] });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  // Server HTML and reduced motion show every step reached; the client syncs on mount.
  const [reached, setReached] = useState<number>(STEPS.length);

  useEffect(() => {
    if (!reduce) setReached(stepsReached(scrollYProgress.get()));
  }, [reduce, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (!reduce) setReached(stepsReached(value));
  });

  const rail = reduce ? 1 : progress;

  return (
    <section
      id="how-it-works"
      aria-labelledby="process-title"
      className="scroll-mt-20 border-t border-border"
    >
      <div className="page-container py-[var(--section-space)]">
        <div
          ref={header.ref}
          data-reveal={header.state}
          className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12"
        >
          <div className="lg:col-span-7">
            <p className="fade-item eyebrow" style={d(0)}>
              How it works
            </p>
            <h2
              id="process-title"
              className="fade-item mt-5 max-w-[20ch] type-section"
              style={d(100)}
            >
              A clear process, from first call to ongoing improvement.
            </h2>
          </div>
          <p className="fade-item lede lg:col-span-5" style={d(220)}>
            You always know what's being built, why, and what happens next.
          </p>
        </div>

        <ol
          ref={list.ref}
          data-reveal={list.state}
          className="relative mt-14 grid md:mt-20 lg:grid-cols-4"
        >
          {/* Desktop rail: from the first dot to the last, filled by scroll. */}
          <span
            aria-hidden="true"
            className="absolute top-[0.4375rem] right-[25%] left-0 hidden h-px bg-border lg:block"
          >
            <motion.span
              className="absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 bg-accent"
              style={{ scaleX: rail }}
            />
          </span>
          {STEPS.map((step, index) => {
            const lit = index < reached;
            return (
              <li
                key={step.title}
                data-lit={lit || undefined}
                className="group/step relative grid grid-cols-[2rem_1fr] gap-x-4 pb-12 last:pb-0 lg:block lg:pr-8 lg:pb-0"
              >
                {index < LAST && (
                  <MobileSegment progress={progress} index={index} full={!!reduce} />
                )}
                <span
                  aria-hidden="true"
                  className="relative mt-1 block size-[0.875rem] rounded-full border-2 border-border bg-background transition-[border-color,background-color,box-shadow,scale] duration-[var(--dur-base)] ease-[var(--ease-pop)] group-data-[lit]/step:scale-110 group-data-[lit]/step:border-accent group-data-[lit]/step:bg-accent group-data-[lit]/step:shadow-[0_0_0_6px_rgb(0_102_255/0.12)] lg:mt-0"
                />
                <div className="fade-item lg:mt-8" style={d(160 + index * 110)}>
                  <p className="tech-label transition-colors duration-[var(--dur-base)] group-data-[lit]/step:text-accent">
                    Step {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="display-md mt-2">{step.title}</h3>
                  <p className="mt-3 max-w-[22rem] leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                  <p className="mt-3 max-w-[22rem] text-[0.875rem] leading-relaxed">
                    <span className="font-medium">Your part: </span>
                    {step.you}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-12 max-w-[46rem] border-t border-border pt-6 leading-relaxed text-muted-foreground">
          The timeline depends on the scope. It is written into the scope before paid work starts.
        </p>
      </div>
    </section>
  );
}
