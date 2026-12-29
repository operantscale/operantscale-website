/**
 * Shared site content: navigation, the services and the contact topics.
 * Pages read from here so names and links stay identical everywhere.
 */

/** Header links: the demo page, bands of the homepage, then contact. The logo goes home. */
export const NAV_LINKS = [
  { label: "Demos", to: "/demo", hash: "" },
  { label: "Services", to: "/", hash: "what-we-do" },
  { label: "How It Works", to: "/", hash: "how-it-works" },
  { label: "FAQ", to: "/", hash: "faq" },
  { label: "Contact", to: "/contact", hash: "" },
] as const;

/** Set to a scheduling page to show a "pick a time" link on the contact page. */
export const CALENDAR_URL: string = "";

export type NavLink = (typeof NAV_LINKS)[number];

/** Service pages. */
export type ServicePath =
  | "/services/website-design-for-detailers"
  | "/services/booking-and-follow-up-for-detailers"
  | "/services/customer-follow-up-for-detailers"
  | "/services/google-visibility-for-detailers";

/** The service pages, as the footer lists them. */
export const SERVICES: readonly { label: string; to: ServicePath; hash: string }[] = [
  {
    label: "Website & Online Presence",
    to: "/services/website-design-for-detailers",
    hash: "",
  },
  {
    label: "Booking & Customer CRM",
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "",
  },
  {
    label: "Follow-ups & Customer Retention",
    to: "/services/customer-follow-up-for-detailers",
    hash: "",
  },
  {
    label: "Google Business Profile & Local SEO",
    to: "/services/google-visibility-for-detailers",
    hash: "",
  },
];

/** How customers mostly book today; optional on the contact form. */
export const BOOKING_METHODS = [
  "Instagram DMs",
  "WhatsApp",
  "Phone calls",
  "Website",
  "Booking software",
  "Other",
] as const;

/** The free trial, as a contact topic and in stored applications. */
export const TRIAL_TOPIC = "7-Day Free Trial";

export const CONTACT_TOPICS = [
  TRIAL_TOPIC,
  "Website & Online Presence",
  "Online Booking",
  "Customer CRM",
  "Quote Follow-ups",
  "Local SEO",
  "Not Sure Yet",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && (CONTACT_TOPICS as readonly string[]).includes(value);
}
