import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Breadcrumbs } from "@/components/site/primitives";
import { CookieSettingsButton } from "@/components/site/cookie-consent";
import { trackEvent } from "@/lib/analytics";
import { getBreadcrumbSchema, jsonLd, pageHead, siteConfig } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    ...pageHead({
      title: "Privacy Policy | OperantScale",
      description:
        "How OperantScale handles free trial applications and enquiries, which providers process them, and how optional analytics cookies work.",
      path: "/privacy-policy",
    }),
    scripts: [jsonLd(getBreadcrumbSchema([{ name: "Privacy Policy", path: "/privacy-policy" }]))],
  }),
  component: PrivacyPage,
});

const linkClass = "text-foreground underline underline-offset-4";

function EmailLink({ location }: { location: string }) {
  return (
    <a
      href={`mailto:${siteConfig.email}`}
      onClick={() => trackEvent("email_click", { location })}
      className={linkClass}
    >
      {siteConfig.email}
    </a>
  );
}

function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="pt-[4.5rem]">
        <article className="page-container pt-10 pb-[var(--section-space)] sm:pt-14 lg:pt-20">
          <Breadcrumbs current="Privacy Policy" />
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <header className="lg:col-span-4">
              <h1 className="display-lg">Privacy Policy</h1>
              <p className="tech-label mt-4">Last updated 30 December 2026</p>
            </header>

            <div className="space-y-10 text-[1.0625rem] leading-relaxed text-muted-foreground lg:col-span-7 lg:col-start-6">
              <section>
                <h2 className="text-lg font-medium text-foreground">Who we are</h2>
                <p className="mt-3">
                  This website is run by OperantScale, a digital agency for auto detailing
                  businesses. For anything about this policy or your information, write to{" "}
                  <EmailLink location="privacy_intro" />.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Information we collect</h2>
                <p className="mt-3">
                  This website has one form: the{" "}
                  <Link to="/free-trial" className={linkClass}>
                    free trial application
                  </Link>
                  . When you send it, we collect your name, business name, email address and your
                  business location or service area. If you add them, we also collect your phone or
                  WhatsApp number, your website, your Instagram or Facebook page, the services you
                  offer, how customers contact or book you today, the other OperantScale services
                  you're interested in and what you write to us.
                </p>
                <p className="mt-3">
                  If you email us, we receive your address and what you write. Enquiries sent
                  through our earlier contact form are kept and handled in the same way as
                  applications.
                </p>
                <p className="mt-3">
                  To stop automated spam, the form also uses a hidden field, a timing check and a
                  short-lived check of your IP address against recent submissions. The IP check is
                  held briefly in the server's memory and is not stored with your application. Our
                  hosting provider also keeps standard technical logs of requests.
                </p>
              </section>

              <section id="demo" className="scroll-mt-28">
                <h2 className="text-lg font-medium text-foreground">The interactive demo</h2>
                <p className="mt-3">
                  The{" "}
                  <Link to="/demo" className={linkClass}>
                    booking and CRM demo
                  </Link>{" "}
                  opens a private workspace for your browser, filled with sample records. Bookings,
                  notes and photos you add are saved in it so the two sides of the demo can work
                  together. Please use made-up details. No messages are sent and no payments are
                  taken, and we don't use demo records to contact you.
                </p>
                <p className="mt-3">
                  A cookie named <code className="font-mono text-[0.9375rem]">os_demo</code> holds a
                  random key to your workspace. It is needed for the demo to work, is set only when
                  you open the booking or CRM demo, and lasts 24 hours. While you fill in the
                  booking form, your answers are also kept in that browser tab's own storage until
                  you close it. The CRM demo also keeps two display choices in your browser: whether
                  its menu is narrow and whether you closed its welcome message.
                </p>
                <p className="mt-3">
                  A workspace can no longer be opened 24 hours after it was created, and its records
                  and photos are then deleted by an automatic clean-up. Choosing "Reset demo"
                  deletes what you added straight away. Location and camera details are removed from
                  photos in your browser before they are uploaded.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">How we use it</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>
                    To read and reply to your enquiry and give you the information you asked for.
                  </li>
                  <li>To send you an email confirming we received your application.</li>
                  <li>
                    To review your free trial application and, if it goes ahead, to set up your
                    trial. If you chose other services, to discuss them with you.
                  </li>
                  <li>To prepare a proposal, and to plan and deliver work we agree with you.</li>
                  <li>To keep a record of our conversation.</li>
                  <li>To prevent spam and abuse of the form.</li>
                  <li>
                    If you allow analytics cookies, to understand how the website is used and how
                    well it performs.
                  </li>
                </ul>
                <p className="mt-3">We do not sell your information or use it for advertising.</p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Emails we send</h2>
                <p className="mt-3">
                  When you send the application, two emails go out: a notification to us with what
                  you sent, and a short confirmation to the address you entered, telling you we
                  received it. We then reply to you personally. We do not add you to a mailing list.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Who processes it for us</h2>
                <p className="mt-3">We use these providers, each for a specific job:</p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>
                    <span className="text-foreground">Vercel</span> hosts the website and runs the
                    server code that handles the form. It also provides Vercel Web Analytics and
                    Speed Insights (see below).
                  </li>
                  <li>
                    <span className="text-foreground">MongoDB</span> (MongoDB Atlas) stores the
                    enquiries and free trial applications, and the interactive demo's workspaces, in
                    a database in the United States that needs a sign-in only our server and we
                    have.
                  </li>
                  <li>
                    <span className="text-foreground">Resend</span> sends the notification and
                    confirmation emails for each application.
                  </li>
                  <li>
                    <span className="text-foreground">Google</span> provides Google Analytics, which
                    runs only if you accept analytics cookies.
                  </li>
                </ul>
                <p className="mt-3">
                  These providers process data under their own terms and privacy policies. Some of
                  them process data outside your country. For example, Resend states that it stores
                  email data in the United States.
                </p>
              </section>

              <section id="cookies" className="scroll-mt-28">
                <h2 className="text-lg font-medium text-foreground">Cookies and analytics</h2>
                <p className="mt-3">
                  <span className="text-foreground">Google Analytics (optional).</span> Off by
                  default. If you accept analytics cookies, Google Analytics loads and sets the{" "}
                  <code className="font-mono text-[0.9375rem]">_ga</code> and{" "}
                  <code className="font-mono text-[0.9375rem]">_ga_&lt;id&gt;</code> cookies, which
                  Google documents as lasting up to two years. It records the pages you visit, the
                  campaign link that brought you here if there was one, which service page led you
                  to the form, and actions such as clicking a button or sending the form, along with
                  device, browser and approximate location information that Google derives.
                  Advertising features are not enabled. What you enter in the form or the demo is
                  never sent to analytics. If you reject, or have not chosen, Google Analytics is
                  not loaded at all.
                </p>
                <p className="mt-3">
                  <span className="text-foreground">Vercel Web Analytics and Speed Insights.</span>{" "}
                  These measure visits and page speed without cookies. Vercel describes Web
                  Analytics as identifying visits by a hash of the request that is discarded after
                  24 hours, and Speed Insights as recording anonymous performance data such as page,
                  browser, device type, country and loading times.
                </p>
                <p className="mt-3">
                  We also store your analytics choice in your browser's local storage so we don't
                  ask on every page. It holds only the choice and when you made it. If you close the
                  free trial message at the top of the page, your browser remembers that too, so it
                  stays closed.
                </p>
                <p className="mt-3">
                  You can change or withdraw your choice at any time with{" "}
                  <CookieSettingsButton className={linkClass} />, also linked in the footer. If you
                  withdraw, Google Analytics stops sending data and we remove its cookies from this
                  site where your browser allows.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">How long we keep it</h2>
                <p className="mt-3">
                  We keep enquiries and applications only as long as we need them for the purposes
                  above, such as replying, preparing a proposal or working together. You can ask us
                  to delete yours at any time. Our providers keep their own records, such as email
                  delivery logs, for the periods set out in their terms.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Your choices and requests</h2>
                <p className="mt-3">
                  You can ask to see, correct or delete the information you've sent us by writing to{" "}
                  <EmailLink location="privacy_page" />. Depending on where you live, you may have
                  further rights over your information, and we will handle requests in line with the
                  law that applies to you.
                </p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Changes to this policy</h2>
                <p className="mt-3">
                  If we change how we handle information, we'll update this page and the date at the
                  top.
                </p>
              </section>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
