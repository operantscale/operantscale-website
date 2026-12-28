import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, UsersRound } from "lucide-react";
import { useState } from "react";
import { row, rowLink, td, th } from "@/components/demo/bookings-table";
import { Card, Empty, inputClass, PageTitle } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { formatDate } from "@/lib/demo/schedule";
import { customerRows, matches, vehicleName } from "@/lib/demo/views";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/crm/customers/")({ component: Customers });

type Show = "all" | "returning" | "upcoming" | "enquiry";

function Customers() {
  const { ws } = useWorkspace();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<Show>("all");
  const all = customerRows(ws);
  const rows = all.filter(({ customer, vehicles, bookings }) => {
    const done = bookings.filter((b) => b.booking.status === "completed").length;
    return (
      matches(query, customer.name, customer.email, customer.phone, ...vehicles.map(vehicleName)) &&
      (show === "all" ||
        (show === "returning" && bookings.length > 1) ||
        (show === "upcoming" && bookings.some((b) => b.booking.status === "confirmed")) ||
        (show === "enquiry" && done === 0))
    );
  });

  return (
    <>
      <PageTitle
        title="Customers"
        intro="One record per person, with their vehicles, appointments and quotes."
      />
      <Card>
        <div className="grid gap-2.5 p-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:p-4">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              aria-label="Search customers"
              placeholder="Name, email, phone or vehicle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={cn(inputClass, "pl-9")}
            />
          </div>
          <select
            aria-label="Show"
            value={show}
            onChange={(e) => setShow(e.target.value as Show)}
            className={inputClass}
          >
            <option value="all">All customers</option>
            <option value="returning">Returning customers</option>
            <option value="upcoming">Has a confirmed appointment</option>
            <option value="enquiry">No completed job yet</option>
          </select>
        </div>
        <p
          role="status"
          className="border-t border-line px-4 py-2.5 text-[0.8125rem] text-muted-foreground sm:px-5"
        >
          {rows.length} of {all.length} customers
        </p>
        {rows.length === 0 ? (
          <Empty icon={UsersRound} title="No customers match">
            Try another name, or show all customers.
          </Empty>
        ) : (
          <>
            <table className="w-full max-lg:hidden">
              <caption className="sr-only">Customers</caption>
              <thead className="text-[0.8125rem]">
                <tr>
                  <th scope="col" className={th}>
                    Name
                  </th>
                  <th scope="col" className={th}>
                    Contact
                  </th>
                  <th scope="col" className={th}>
                    Vehicles
                  </th>
                  <th scope="col" className={`${th} text-right`}>
                    Requests
                  </th>
                  <th scope="col" className={th}>
                    Last appointment
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ customer, vehicles, bookings, lastAppointment }) => (
                  <tr key={customer.id} className={row}>
                    <td className={td}>
                      <Link
                        to="/demo/crm/customers/$customerId"
                        params={{ customerId: customer.id }}
                        className={rowLink}
                      >
                        {customer.name}
                      </Link>
                    </td>
                    <td className={td}>
                      <span className="block">{customer.phone}</span>
                      <span className="block text-[0.8125rem] text-muted-foreground">
                        {customer.email}
                      </span>
                    </td>
                    <td className={td}>{vehicles.map(vehicleName).join(", ")}</td>
                    <td className={`${td} text-right tabular-nums`}>{bookings.length}</td>
                    <td className={td}>
                      {lastAppointment ? (
                        formatDate(lastAppointment)
                      ) : (
                        <span className="text-muted-foreground">None yet</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="border-t border-line lg:hidden">
              {rows.map(({ customer, vehicles, bookings, lastAppointment }) => (
                <li key={customer.id} className="border-t border-line first:border-t-0">
                  <Link
                    to="/demo/crm/customers/$customerId"
                    params={{ customerId: customer.id }}
                    className="block px-4 py-3.5 active:bg-background"
                  >
                    <span className="flex justify-between gap-3">
                      <span className="font-medium">{customer.name}</span>
                      <span className="text-[0.8125rem] text-muted-foreground">
                        {bookings.length} {bookings.length === 1 ? "request" : "requests"}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-muted-foreground">
                      {vehicles.map(vehicleName).join(", ")}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem]">
                      {customer.phone}
                      {lastAppointment && `, last appointment ${formatDate(lastAppointment)}`}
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
