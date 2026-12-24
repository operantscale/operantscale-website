/**
 * Shared site content: navigation, the four services and the contact topics.
 * Pages read from here so names and links stay identical everywhere.
 */

/** Header and footer links: the demo page, then bands of the homepage. The logo goes home. */
export const NAV_LINKS = [
  { label: "Demos", to: "/demo", hash: "" },
  { label: "Services", to: "/", hash: "what-we-do" },
  { label: "How It Works", to: "/", hash: "how-it-works" },
  { label: "FAQ", to: "/", hash: "faq" },
] as const;

/** Booking page of the running reference app, linked from /demo. */
export const LIVE_DEMO_URL = "https://operantscale-demo.vercel.app/book";

/** Set to a scheduling page to show a "pick a time" link on the contact page. */
export const CALENDAR_URL: string = "";

export type NavLink = (typeof NAV_LINKS)[number];

/** Service pages. */
export type ServicePath =
  | "/services/website-design-for-detailers"
  | "/services/booking-and-follow-up-for-detailers"
  | "/services/customer-follow-up-for-detailers";

/** The four services. Booking and CRM share a page, so each links to its own part of it. */
export const SERVICES: readonly { label: string; to: ServicePath; hash: string }[] = [
  {
    label: "Website & Online Presence",
    to: "/services/website-design-for-detailers",
    hash: "",
  },
  {
    label: "Online Booking",
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "online-booking",
  },
  {
    label: "Customer CRM",
    to: "/services/booking-and-follow-up-for-detailers",
    hash: "customer-crm",
  },
  { label: "Follow-ups", to: "/services/customer-follow-up-for-detailers", hash: "" },
];

export const CONTACT_TOPICS = [
  "Website & Online Presence",
  "Online Booking",
  "Customer CRM",
  "Quote Follow-ups",
  "Local SEO & Marketing",
  "Not Sure Yet",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && (CONTACT_TOPICS as readonly string[]).includes(value);
}
