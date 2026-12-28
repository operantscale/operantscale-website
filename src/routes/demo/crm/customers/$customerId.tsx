import { createFileRoute, Link } from "@tanstack/react-router";
import { CarFront } from "lucide-react";
import { BookingsTable } from "@/components/demo/bookings-table";
import { NotInDemo } from "@/components/demo/not-in-demo";
import { ActivityList, NotesList } from "@/components/demo/records";
import { Badge, Facts, Fold, PageTitle, Panel } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { SIZES, sumPrice, VEHICLE_TYPES } from "@/lib/demo/catalogue";
import { isOpen } from "@/lib/demo/model";
import { formatDate } from "@/lib/demo/schedule";
import {
  activityOf,
  customerRows,
  formatMoment,
  PREFERS,
  QUOTE,
  quoteStatus,
  serviceNames,
  vehicleName,
} from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/customers/$customerId")({
  component: CustomerPage,
});

function CustomerPage() {
  const { customerId } = Route.useParams();
  const { ws, today, money } = useWorkspace();
  const found = customerRows(ws).find((r) => r.customer.id === customerId);
  if (!found) return <NotInDemo what="customer" to="/demo/crm/customers" />;

  const { customer, vehicles, bookings, lastAppointment } = found;
  const quotes = ws.quotes.filter((q) => q.customerId === customer.id).reverse();
  const having = (status: string) => bookings.filter((row) => row.booking.status === status);
  const requests = bookings.filter((row) => isOpen(row.booking));
  const confirmed = having("confirmed");
  const table = (rows: typeof bookings, caption: string) => (
    <BookingsTable rows={rows} showCustomer={false} caption={`${caption}, ${customer.name}`} />
  );

  return (
    <>
      <PageTitle
        back={{ to: "/demo/crm/customers", label: "All customers" }}
        title={customer.name}
        intro={`Customer since ${formatMoment(ws, customer.createdAt).split(",").slice(0, 2).join(",")}`}
      />
      <div className="grid gap-5">
        <div className="grid gap-5 md:grid-cols-2">
          <Panel title="Contact details">
            <div className="p-4 sm:p-5">
              <Facts
                items={[
                  ["Phone", customer.phone],
                  ["Prefers", PREFERS[customer.preference]],
                  ["Email", customer.email, "wide"],
                  ["Last appointment", lastAppointment ? formatDate(lastAppointment) : "None yet"],
                ]}
              />
            </div>
          </Panel>
          <Panel title="Vehicles">
            <ul className="grid gap-4 p-4 sm:p-5">
              {vehicles.map((vehicle) => {
                const type = VEHICLE_TYPES.find((t) => t.id === vehicle.type);
                return (
                  <li key={vehicle.id} className="flex items-center gap-3">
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
        </div>
        <Panel title="Recent requests">
          {requests.length > 0 ? (
            table(requests, "Recent requests")
          ) : (
            <p className="p-4 text-muted-foreground sm:p-5">No open requests.</p>
          )}
        </Panel>
        <Panel title="Confirmed appointments">
          {confirmed.length > 0 ? (
            table(confirmed, "Confirmed appointments")
          ) : (
            <p className="p-4 text-muted-foreground sm:p-5">No appointment is booked.</p>
          )}
        </Panel>
        {(
          [
            ["Previous services", having("completed")],
            ["Cancelled requests", having("cancelled")],
          ] as const
        ).map(
          ([title, rows]) =>
            rows.length > 0 && (
              <Fold key={title} title={`${title} (${rows.length})`}>
                {table(rows, title)}
              </Fold>
            ),
        )}
        {quotes.length > 0 && (
          <Fold title={`Quotes (${quotes.length})`}>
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
                        <span className="font-medium">{quote.ref}</span>{" "}
                        <span className="text-muted-foreground">{serviceNames(quote.lines)}</span>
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
          </Fold>
        )}
        <Panel title="Internal notes">
          <div className="p-4 sm:p-5">
            <NotesList
              notes={ws.notes.filter((n) => n.customerId === customer.id)}
              customerId={customer.id}
              bookingId={null}
            />
          </div>
        </Panel>
        <Fold title="Recent activity">
          <div className="p-4 sm:p-5">
            <ActivityList items={activityOf(ws, { customerId: customer.id }).slice(0, 20)} linked />
          </div>
        </Fold>
      </div>
    </>
  );
}
