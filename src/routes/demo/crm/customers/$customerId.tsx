import { createFileRoute, Link } from "@tanstack/react-router";
import { CarFront, FileText } from "lucide-react";
import { BookingsTable } from "@/components/demo/bookings-table";
import { NotInDemo } from "@/components/demo/not-in-demo";
import { ActivityList, NotesList } from "@/components/demo/records";
import { Badge, Empty, Facts, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { SIZES, sumPrice, VEHICLE_TYPES } from "@/lib/demo/catalogue";
import { formatDate } from "@/lib/demo/schedule";
import {
  activityOf,
  customerRows,
  formatMoment,
  QUOTE,
  quoteStatus,
  vehicleName,
} from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/customers/$customerId")({
  component: CustomerPage,
});

const PREFERS = { email: "Email", phone: "Phone call", sms: "Text message", whatsapp: "WhatsApp" };

function CustomerPage() {
  const { customerId } = Route.useParams();
  const { ws, today, money } = useWorkspace();
  const found = customerRows(ws).find((r) => r.customer.id === customerId);
  if (!found) return <NotInDemo what="customer" to="/demo/crm/customers" />;

  const { customer, vehicles, bookings, lastAppointment } = found;
  const quotes = ws.quotes.filter((q) => q.customerId === customer.id).reverse();
  const services = new Map<string, number>();
  for (const { booking } of bookings)
    if (booking.status === "completed")
      for (const line of booking.lines) services.set(line.name, (services.get(line.name) ?? 0) + 1);

  return (
    <>
      <PageTitle
        back={{ to: "/demo/crm/customers", label: "All customers" }}
        title={customer.name}
        intro={`Customer since ${formatMoment(ws, customer.createdAt).split(",").slice(0, 2).join(",")}`}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <Panel title="Booking history">
            <BookingsTable
              rows={bookings}
              showCustomer={false}
              caption={`Bookings of ${customer.name}`}
            />
          </Panel>
          <Panel title="Vehicles">
            <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
              {vehicles.map((vehicle) => {
                const type = VEHICLE_TYPES.find((t) => t.id === vehicle.type);
                return (
                  <li
                    key={vehicle.id}
                    className="flex items-center gap-3 rounded-lg border border-line p-3"
                  >
                    {type ? (
                      <img
                        src={type.image}
                        alt=""
                        width={96}
                        height={60}
                        loading="lazy"
                        className="h-[3.75rem] w-24 rounded-md object-cover"
                      />
                    ) : (
                      <CarFront aria-hidden="true" className="size-6" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium">{vehicleName(vehicle)}</p>
                      <p className="text-[0.8125rem] text-muted-foreground">
                        {type?.label},{" "}
                        {SIZES.find((s) => s.id === vehicle.size)?.label.toLowerCase()}
                      </p>
                      {vehicle.notes && <p className="text-[0.8125rem]">{vehicle.notes}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
          <Panel title="Quotes">
            {quotes.length === 0 ? (
              <Empty icon={FileText} title="No quotes yet">
                Quotes made from this customer's bookings appear here.
              </Empty>
            ) : (
              <ul>
                {quotes.map((quote) => {
                  const status = QUOTE[quoteStatus(quote, today)];
                  return (
                    <li key={quote.id} className="border-t border-line first:border-t-0">
                      <Link
                        to="/demo/crm/quotes/$quoteId"
                        params={{ quoteId: quote.id }}
                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3.5 transition-colors duration-200 hover:bg-background sm:px-5"
                      >
                        <span>
                          <span className="font-medium">{quote.ref}</span>
                          <span className="text-muted-foreground">
                            {" "}
                            {quote.lines
                              .filter((l) => l.kind !== "addon")
                              .map((l) => l.name)
                              .join(", ")}
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="tabular-nums">{money(sumPrice(quote.lines))}</span>
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
        <div className="grid gap-5 md:max-xl:grid-cols-2">
          <Panel title="Details">
            <div className="p-4 sm:p-5">
              <Facts
                items={[
                  ["Phone", customer.phone],
                  ["Prefers", PREFERS[customer.preference]],
                  ["Email", customer.email, "wide"],
                  ["Last appointment", lastAppointment ? formatDate(lastAppointment) : "None yet"],
                ]}
              />
              <h3 className="mt-5 mb-1 text-[0.8125rem] font-normal text-muted-foreground">
                Previous services
              </h3>
              {services.size === 0 ? (
                <p>No completed work yet</p>
              ) : (
                <ul>
                  {[...services].map(([name, count]) => (
                    <li key={name}>
                      {name}
                      {count > 1 && <span className="text-muted-foreground">, {count} times</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Panel>
          <Panel title="Internal notes">
            <div className="p-4 sm:p-5">
              <NotesList
                notes={ws.notes.filter((n) => n.customerId === customer.id)}
                customerId={customer.id}
                bookingId={null}
              />
            </div>
          </Panel>
          <Panel title="Activity" className="md:max-xl:col-span-2">
            <div className="p-4 sm:p-5">
              <ActivityList
                items={activityOf(ws, { customerId: customer.id }).slice(0, 20)}
                linked
              />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
