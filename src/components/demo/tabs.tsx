/* Links between pages that share one entry in the CRM menu. */
import { Link } from "@tanstack/react-router";
import { segment, segmentGroup } from "./ui";

const TABS = {
  Requests: [
    { to: "/demo/crm/bookings", label: "Requests" },
    { to: "/demo/crm/quotes", label: "Quotes" },
  ],
  Settings: [
    { to: "/demo/crm/settings", label: "Booking" },
    { to: "/demo/crm/general", label: "Business" },
    { to: "/demo/crm/integrations", label: "Integrations" },
  ],
} as const;

export function Tabs({
  of,
  current,
}: {
  of: keyof typeof TABS;
  current: (typeof TABS)[keyof typeof TABS][number]["to"];
}) {
  return (
    <nav aria-label={`${of} pages`} className={segmentGroup}>
      {TABS[of].map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          aria-current={to === current ? "page" : undefined}
          className={segment(to === current)}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
