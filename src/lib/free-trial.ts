/*
 * The 7-day free trial, in the owner's scope: exactly three deliverables, free for seven days from
 * the day the setup is ready. Everything the site says about the offer starts here. Do not add
 * other services to it, and do not state prices or terms for afterwards: none are set.
 */

export const TRIAL_CTA = "Start your 7-day free trial";

/** Local storage key and <html data-trial-bar> value for a visitor who closed the bar. */
export const TRIAL_BAR_KEY = "os_trial_bar";

export const TRIAL_DELIVERABLES = [
  {
    name: "Professional landing page",
    summary: "One complete page, customised for your business, that explains what you offer.",
    points: [
      "Your branding and services",
      "Your photos and contact details",
      "A clear way to book",
    ],
  },
  {
    name: "Online booking system",
    summary: "Customers choose a service, add their vehicle and request a day and time.",
    points: ["Service selection", "Customer and vehicle details", "Preferred date and time"],
  },
  {
    name: "Basic CRM dashboard",
    summary: "Customer records, booking requests and their status, together in one place.",
    points: ["Customer records", "Booking requests", "Booking statuses"],
  },
] as const;

/** Said wherever the trial's limits are listed. */
export const TRIAL_EXCLUDED = [
  "Websites with several pages",
  "Local SEO and Google Business Profile work",
  "Advanced or automatic follow-ups",
  "Custom integrations and other custom work",
] as const;

/** The three steps, used on the homepage and on /free-trial. */
export const TRIAL_STEPS = [
  {
    title: "Apply",
    body: "Tell us about your business in a short form. We review it and contact you by email. Applying doesn't commit you to anything.",
  },
  {
    title: "Setup",
    body: "If we go ahead, you share your services, logo and photos, and we prepare all three parts. This time doesn't count towards your seven days.",
  },
  {
    title: "Try it free for seven days",
    body: "Your seven days begin when the setup is ready to use. Before they end, we go through your options together. You don't have to continue.",
  },
] as const;

/** Choices for "Services you offer" in the application. */
export const TRIAL_SERVICES = [
  "Ceramic coating",
  "Paint correction",
  "Interior detailing",
  "Exterior detailing",
  "Full detailing",
  "Other",
] as const;

/** Shown on /free-trial and copied word for word into its FAQPage JSON-LD. */
export const TRIAL_FAQS = [
  {
    question: "When does the seven-day trial begin?",
    answer:
      "When your setup is ready for you to use. Applying doesn't start it, and the time we spend preparing it doesn't count.",
  },
  {
    question: "Do I need to give payment details?",
    answer:
      "No. We don't ask for a card or any other payment details, and no payment is taken during the trial.",
  },
  {
    question: "Do I need an existing website?",
    answer:
      "No. A landing page is part of the trial. If you already have a website or a social profile, share it so we can see how you present your business today.",
  },
  {
    question: "What do you need from me?",
    answer:
      "To apply, your name, business name, email and the area you serve. If we go ahead, we'll ask for your services, contact details and how you take bookings. A logo and photos of your work help too.",
  },
  {
    question: "What happens after the seven days?",
    answer:
      "Before the trial ends, we explain your options, including what continuing would involve and any cost. Nothing is charged automatically, and you are not required to continue.",
  },
  {
    question: "Can I ask about SEO or other services as well?",
    answer:
      "Yes. Choose the services you're interested in when you apply. They are not part of the trial, so we discuss them with you separately and agree any work in writing.",
  },
] as const;
