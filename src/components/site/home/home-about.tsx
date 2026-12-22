import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ButtonLink } from "@/components/site/primitives";
import { MagicText } from "@/components/ui/magic-text";
import { BlurWords } from "@/components/site/reveal";
import { useRevealState } from "@/lib/use-reveal-state";

const LEAD = "More than a digital presence.";
const STATEMENT = "A better way to run your detailing business.";

const COPY = [
  "At OperantScale, we understand that running a detailing business involves more than delivering great results. It’s also about attracting customers, managing enquiries, handling bookings, and creating an experience that keeps people coming back.",
  "We bring websites, booking systems, business automation, and digital marketing together to help auto detailing businesses build a stronger online presence and manage customer interactions more effectively.",
];

/**
 * Homepage about block: an editorial split. The headline blurs in on the left; on the right a
 * hairline draws down, a blue marker follows reading progress and the copy fills in word by word.
 */
export function HomeAbout() {
  const { ref, state } = useRevealState();
  const copyRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const leadCount = LEAD.split(" ").length;
  const afterHeadline = (leadCount + STATEMENT.split(" ").length) * 55 + 250;
  const delay = (ms: number) => ({ "--d": `${afterHeadline + ms}ms` }) as CSSProperties;

  // Glow drifts with the section; the marker tracks how far the copy has been read.
  const { scrollYProgress: sectionProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(sectionProgress, [0, 1], reduce ? [0, 0] : [-80, 120]);
  const { scrollYProgress: copyProgress } = useScroll({
    target: copyRef,
    offset: ["start 0.85", "end 0.5"],
  });
  const markerY = useTransform(copyProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      ref={ref}
      id="about"
      data-reveal={state}
      aria-labelledby="about-title"
      className="relative scroll-mt-20 overflow-clip border-t border-border"
    >
      {/* Soft blue light behind the headline; decorative only. */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY }}
        className="pointer-events-none absolute top-[-10rem] -left-[12rem] -z-10 h-[36rem] w-[46rem] max-w-[140vw] rounded-full bg-[radial-gradient(closest-side,rgb(107_157_245/0.2),transparent)]"
      />

      <div className="page-container py-[var(--section-space)]">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p
              className="fade-item inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/8 px-4 py-1.5 text-[0.8125rem] font-medium"
              style={{ "--d": "0ms" } as CSSProperties}
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              About OperantScale
            </p>

            <h2 id="about-title" className="mt-6 type-section">
              {/* One copy of the text: the word spans read as a normal sentence. */}
              <span className="type-soft block text-muted-foreground">
                <BlurWords text={LEAD} start={120} />
              </span>{" "}
              <span className="block">
                <BlurWords text={STATEMENT} start={120 + leadCount * 55} />
              </span>
            </h2>

            <div className="fade-item mt-9 hidden lg:block" style={delay(200)}>
              <ButtonLink
                to="/"
                hash="what-we-do"
                arrow
                track={{ name: "discover_what_we_do", location: "home_about" }}
              >
                Discover What We Do
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-12">
            <div
              ref={copyRef}
              className="fade-item relative space-y-6 type-lead lg:pl-12"
              style={delay(0)}
            >
              {/* Hairline that draws down, with a marker riding it as the copy is read. */}
              <span
                aria-hidden="true"
                className="about-rule absolute inset-y-0 left-0 hidden w-px origin-top bg-border lg:block"
                style={delay(0)}
              >
                <motion.span
                  style={{ top: markerY }}
                  className="absolute -left-px h-14 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                />
              </span>
              {COPY.map((text) => (
                <MagicText key={text} text={text} />
              ))}
            </div>

            <div className="fade-item mt-9 lg:hidden" style={delay(200)}>
              <ButtonLink
                to="/"
                hash="what-we-do"
                arrow
                track={{ name: "discover_what_we_do", location: "home_about" }}
              >
                Discover What We Do
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
