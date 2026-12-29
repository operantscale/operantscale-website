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

/** Shown on /free-trial and copied word for word into its FAQPage JSON-LD. */
export const TRIAL_FAQS = [
  {
    question: "What is included in the 7-day free trial?",
    answer:
      "Three things, set up for your detailing business: a professional multi-section landing page, an online booking system and a basic CRM dashboard. SEO, Google Business Profile work, advanced automation and marketing campaigns are separate services and are not part of the trial.",
  },
  {
    question: "Is payment required during the trial?",
    answer: "No. The seven days are free, and the application doesn't ask for any payment details.",
  },
  {
    question: "When do the seven days begin?",
    answer:
      "When your setup is ready for you to use, not when you apply. The time we spend building it doesn't count towards your seven days.",
  },
  {
    question: "Do I need to provide my business information and branding?",
    answer:
      "Yes. We need your business details, the services you offer and how you'd like to take bookings. If you have a logo, brand colours, photos of your work or genuine customer reviews, send those too. We only publish reviews and photos you supply.",
  },
  {
    question: "Can I manage bookings and customers myself?",
    answer:
      "Yes. Booking requests appear in your dashboard with the customer, the service and the preferred date and time. You can check customer records and update the status of each booking.",
  },
  {
    question: "What happens after the trial?",
    answer:
      "We'll discuss your options before the trial ends, including what continuing would involve and any cost, so you can decide with the details in front of you.",
  },
  {
    question: "Am I required to continue after seven days?",
    answer: "No. Applying for the trial or using it doesn't commit you to continue.",
  },
] as const;
