/**
 * Shared site content: the services and the answers the application form offers.
 * Pages read from here so names and links stay identical everywhere.
 */

/** Set to a scheduling page to show a "pick a time" link on the contact page. */
export const CALENDAR_URL: string = "";

/** Service pages. */
export type ServicePath =
  | "/services/website-design-for-detailers"
  | "/services/booking-and-follow-up-for-detailers"
  | "/services/customer-follow-up-for-detailers"
  | "/services/google-visibility-for-detailers";

/**
 * What a visitor can say they are interested in beyond the free trial. The id travels in links
 * (/free-trial?interest=local-seo) and to analytics; the label is what the form shows and stores.
 */
export const INTERESTS = [
  { id: "website", label: "Website improvements" },
  { id: "booking-crm", label: "Online booking and CRM" },
  { id: "follow-ups", label: "Customer follow-ups" },
  { id: "local-seo", label: "Local SEO and Google Business Profile" },
  { id: "not-sure", label: "Not sure yet" },
] as const;

export type InterestId = (typeof INTERESTS)[number]["id"];

export function isInterest(value: unknown): value is InterestId {
  return INTERESTS.some(({ id }) => id === value);
}

/**
 * The chosen interests after the service named in the address changed, such as on Back. Only the
 * choice the old address made is replaced; whatever the visitor picked stays.
 */
export function syncInterests(
  chosen: readonly InterestId[],
  before: InterestId | undefined,
  now: InterestId | undefined,
): InterestId[] {
  const kept = chosen.filter((id) => id !== before);
  return now && !kept.includes(now) ? [...kept, now] : kept;
}

/** The service pages: the header menu, the homepage cards and the footer read from here. */
export const SERVICES: readonly {
  label: string;
  /** Footer label. */
  short: string;
  to: ServicePath;
  /** What the owner gets out of it: the heading of the homepage card. */
  outcome: string;
  summary: string;
}[] = [
  {
    label: "Website & Online Presence",
    short: "Website Design",
    to: "/services/website-design-for-detailers",
    outcome: "Customers understand what you offer",
    summary:
      "A complete website with service pages, clear packages and photos of your own work, planned for phones first.",
  },
  {
    label: "Booking & Customer CRM",
    short: "Booking & CRM",
    to: "/services/booking-and-follow-up-for-detailers",
    outcome: "Every request arrives with the details",
    summary:
      "Booking and quote requests with the vehicle, service, photos and preferred time, connected to organised customer records.",
  },
  {
    label: "Follow-ups & Customer Retention",
    short: "Follow-ups",
    to: "/services/customer-follow-up-for-detailers",
    outcome: "Quotes and past customers get a next step",
    summary:
      "Follow-ups on open quotes, aftercare check-ins and rebooking reminders, set up around the tools you use.",
  },
  {
    label: "Google Business Profile & Local SEO",
    short: "Local SEO",
    to: "/services/google-visibility-for-detailers",
    outcome: "Nearby customers can find you",
    summary:
      "An accurate Google Business Profile, clear service pages and consistent listings for the areas you serve.",
  },
];

/** How customers mostly book today; optional in the application. */
export const BOOKING_METHODS = [
  "Instagram DMs",
  "WhatsApp",
  "Phone calls",
  "Website",
  "Booking software",
  "Other",
] as const;

/** The free trial, as stored applications name it. */
export const TRIAL_TOPIC = "7-Day Free Trial";
