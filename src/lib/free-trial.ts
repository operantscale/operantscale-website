/*
 * The 7-day free trial, in the owner's scope: exactly three deliverables, free for seven days from
 * the day the setup is ready. Everything the site says about the offer starts here. Do not add
 * other services to it, and do not state prices or terms for afterwards: none are set.
 */

export const TRIAL_CTA = "Apply for Your Free Trial";

/** Local storage key and <html data-trial-bar> value for a visitor who closed the bar. */
export const TRIAL_BAR_KEY = "os_trial_bar";

export const TRIAL_DELIVERABLES = [
  {
    name: "Professional Landing Page",
    summary:
      "One complete page that presents your services, your business and a clear way to book.",
  },
  {
    name: "Online Booking System",
    summary: "Customers choose a service, add their vehicle and request a date and time.",
  },
  {
    name: "Basic CRM Dashboard",
    summary: "Customers, bookings and their status in one simple place.",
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
    question: "What is included in the 7-day free trial?",
    answer:
      "Three things, set up for your detailing business: a professional multi-section landing page, an online booking system and a basic CRM. Services such as SEO, Google Business Profile work and marketing campaigns are separate and not part of the trial.",
  },
  {
    question: "Is there any payment required?",
    answer: "No. The seven days are free, and we don't ask for a credit card.",
  },
  {
    question: "When does my seven-day trial begin?",
    answer:
      "When your setup is ready for you to use. Applying doesn't start it, and the time we spend building doesn't count.",
  },
  {
    question: "Do I need an existing website?",
    answer:
      "No. Your landing page is part of the trial. If you already have a website or a social profile, share it so we can see how you present your business today.",
  },
  {
    question: "What do you need from my business?",
    answer:
      "To apply, just your name, business name and email. If we go ahead, we'll ask for your services, contact details and how you take bookings. A logo, photos of your work and genuine customer reviews help too, if you have them.",
  },
  {
    question: "What happens after the seven-day trial?",
    answer:
      "Before it ends, we'll go through your options with you, including what continuing would involve and any cost. Nothing is charged automatically, because we don't take payment details.",
  },
  {
    question: "Am I required to continue?",
    answer: "No. Applying for the trial or using it doesn't commit you to anything afterwards.",
  },
] as const;
