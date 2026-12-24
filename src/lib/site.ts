/**
 * Shared site content: navigation, the three solution areas and the contact topics.
 * Pages read from here so names and links stay identical everywhere.
 */

/** Header and footer links. Each jumps to a band of the homepage; the logo goes home. */
export const NAV_LINKS = [
  { label: "Demos", to: "/", hash: "demos" },
  { label: "Services", to: "/", hash: "what-we-do" },
  { label: "How It Works", to: "/", hash: "how-it-works" },
  { label: "FAQ", to: "/", hash: "faq" },
] as const;

/** The running reference app. Booking there writes to a demo database. */
export const LIVE_DEMO_URL = "https://operantscale-demo.vercel.app/book";

/** Set to a scheduling page to show a "pick a time" link on the contact page. */
export const CALENDAR_URL: string = "";

export type NavLink = (typeof NAV_LINKS)[number];

export type SolutionId = "digital-presence" | "booking-operations" | "marketing-growth";

/** Service pages. */
export type ServicePath =
  "/services/website-design-for-detailers" | "/services/booking-and-follow-up-for-detailers";

export type SolutionArea = {
  id: SolutionId;
  /** Two-digit index shown beside the name. */
  number: string;
  /** Full name used in headings, navigation and the footer. */
  name: string;
  /** One line that says what the area covers, in plain words. */
  summary: string;
  /** The services in this area, short enough for a list. */
  includes: readonly string[];
  /** Value sent with the contact form when a visitor arrives from this area. */
  contactTopic: ContactTopic;
  /** The service page that covers this area. */
  servicePath: ServicePath;
};

export const SOLUTION_AREAS: readonly SolutionArea[] = [
  {
    id: "digital-presence",
    number: "01",
    name: "Storefront",
    summary:
      "A professional online presence that helps customers understand your services, trust your work and find you on Google.",
    includes: [
      "Website design and development",
      "Service, package and landing pages",
      "Mobile-first layouts",
      "Brand and visual identity improvements",
      "Local SEO and Google Business Profile",
    ],
    contactTopic: "Website & Online Presence",
    servicePath: "/services/website-design-for-detailers",
  },
  {
    id: "booking-operations",
    number: "02",
    name: "Booking & Intake",
    summary:
      "Easier appointment requests for customers, and one organised place for you to manage bookings, enquiries and follow-ups.",
    includes: [
      "Online booking and scheduling",
      "Quote and enquiry forms",
      "Customer and vehicle records",
      "Reminders, email and SMS notifications",
      "Missed-call text back and lead follow-up",
    ],
    contactTopic: "Booking Systems",
    servicePath: "/services/booking-and-follow-up-for-detailers",
  },
  {
    id: "marketing-growth",
    number: "03",
    name: "Retention & Follow-Up",
    summary: "Follow up quiet quotes, collect reviews and bring past customers back.",
    includes: [
      "Google and Meta advertising",
      "Campaign landing pages",
      "Review collection",
      "Customer reactivation and retention",
      "Social creatives and promotional designs",
    ],
    contactTopic: "Marketing & Advertising",
    servicePath: "/services/booking-and-follow-up-for-detailers",
  },
] as const;

export const CONTACT_TOPICS = [
  "Website & Online Presence",
  "Booking Systems",
  "Marketing & Advertising",
  "Not Sure Yet",
] as const;

export const BUSINESS_TYPES = ["Solo or mobile", "Studio or shop"] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && (CONTACT_TOPICS as readonly string[]).includes(value);
}
