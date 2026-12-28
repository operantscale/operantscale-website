import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { Card, demoButton, Empty } from "./ui";

/** For an address whose record was reset, expired or belongs to someone else's demo. */
export function NotInDemo({
  what,
  to,
}: {
  what: "request" | "customer" | "quote";
  to: "/demo/crm/bookings" | "/demo/crm/customers" | "/demo/crm/quotes";
}) {
  return (
    <Card>
      <Empty
        icon={SearchX}
        title={`This ${what} isn't in your demo`}
        action={
          <Link to={to} className={demoButton()}>
            See all {what}s
          </Link>
        }
      >
        It may have been removed by a reset. Every visitor has their own private records.
      </Empty>
    </Card>
  );
}
