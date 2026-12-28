import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { row, rowLink, td, th } from "@/components/demo/bookings-table";
import { Badge, Card, Empty, PageTitle, Segments } from "@/components/demo/ui";
import { Tabs } from "@/components/demo/tabs";
import { useWorkspace } from "@/components/demo/workspace";
import { formatDate, shopTime } from "@/lib/demo/schedule";
import { bookingRows, QUOTE, quoteStatus, vehicleName } from "@/lib/demo/views";

const SHOW = [
  { value: "all", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "waiting", label: "Awaiting response" },
  { value: "closed", label: "Answered" },
] as const;
type Show = (typeof SHOW)[number]["value"];

export const Route = createFileRoute("/demo/crm/quotes/")({
  validateSearch: (search: Record<string, unknown>): { status?: Show } =>
    SHOW.some((s) => s.value === search["status"]) ? { status: search["status"] as Show } : {},
  component: Quotes,
});

function Quotes() {
  const { ws, today, money } = useWorkspace();
  const { status = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const group = (s: ReturnType<typeof quoteStatus>): Show =>
    s === "draft" ? "draft" : s === "sent" || s === "viewed" ? "waiting" : "closed";
  const rows = bookingRows(ws)
    .flatMap((r) => (r.quote ? { ...r, quote: r.quote, state: quoteStatus(r.quote, today) } : []))
    .filter((r) => status === "all" || group(r.state) === status)
    .sort((a, b) => b.quote.createdAt.localeCompare(a.quote.createdAt));
  const made = (at: string) => formatDate(shopTime(ws.settings.timezone, at).date);

  return (
    <>
      <PageTitle
        title="Quotes"
        intro="Every quote belongs to a request. To make one, open the request it is for."
        actions={<Tabs of="Requests" current="/demo/crm/quotes" />}
      />
      <div className="mb-4 max-w-full overflow-x-auto">
        <Segments
          label="Show quotes"
          options={SHOW}
          value={status}
          onChange={(next) =>
            void navigate({ search: next === "all" ? {} : { status: next }, replace: true })
          }
        />
      </div>
      <Card>
        {rows.length === 0 ? (
          <Empty icon={FileText} title="No quotes here">
            Open a request and choose Prepare quote to make one.
          </Empty>
        ) : (
          <>
            <table className="w-full max-lg:hidden">
              <caption className="sr-only">Quotes</caption>
              <thead className="text-[0.8125rem]">
                <tr>
                  {["Quote", "Customer", "Vehicle", "Services", "Created"].map((name) => (
                    <th
                      key={name}
                      scope="col"
                      className={`${th} ${name === "Services" ? "max-lg:hidden" : ""}`}
                    >
                      {name}
                    </th>
                  ))}
                  <th scope="col" className={`${th} text-right`}>
                    Amount
                  </th>
                  <th scope="col" className={th}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ quote, state, customer, vehicle, services, amount }) => (
                  <tr key={quote.id} className={row}>
                    <td className={td}>
                      <Link
                        to="/demo/crm/quotes/$quoteId"
                        params={{ quoteId: quote.id }}
                        className={rowLink}
                      >
                        {quote.ref}
                      </Link>
                    </td>
                    <td className={td}>{customer.name}</td>
                    <td className={td}>{vehicleName(vehicle)}</td>
                    <td className={`${td} max-lg:hidden`}>{services}</td>
                    <td className={`${td} whitespace-nowrap`}>{made(quote.createdAt)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(amount)}</td>
                    <td className={td}>
                      <Badge tone={QUOTE[state].tone}>{QUOTE[state].label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="lg:hidden">
              {rows.map(({ quote, state, customer, vehicle, services, amount }) => (
                <li key={quote.id} className="border-t border-line first:border-t-0">
                  <Link
                    to="/demo/crm/quotes/$quoteId"
                    params={{ quoteId: quote.id }}
                    className="block px-4 py-3.5 active:bg-background"
                  >
                    <span className="flex justify-between gap-3">
                      <span className="font-medium">
                        {customer.name}, {quote.ref}
                      </span>
                      <Badge tone={QUOTE[state].tone}>{QUOTE[state].label}</Badge>
                    </span>
                    <span className="mt-1 block text-muted-foreground">
                      {vehicleName(vehicle)}, {services}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem]">
                      {money(amount)}, created {made(quote.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </>
  );
}
