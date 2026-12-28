import { Link } from "@tanstack/react-router";
import type { Booking } from "@/lib/demo/model";
import { formatSlot } from "@/lib/demo/schedule";
import { nextAction, STATUS, vehicleName, type BookingRow } from "@/lib/demo/views";
import { Badge } from "./ui";
import { useWorkspace } from "./workspace";

export const th = "px-3 py-2.5 text-left font-normal text-muted-foreground first:pl-5 last:pr-5";
export const td = "px-3 py-3 align-middle first:pl-5 last:pr-5";
/** Stretches a row's link over the whole row. */
export const rowLink = "font-medium whitespace-nowrap after:absolute after:inset-0 hover:underline";
export const row =
  "relative border-t border-line transition-colors duration-200 hover:bg-background";

/** Says what the date is, so a requested time never reads as an agreed one. */
const dateNote = (booking: Booking) =>
  booking.status === "cancelled" ? null : booking.confirmed ? "Confirmed" : "Requested";

/** Requests as a table, or as a list of cards where a table would not fit. */
export function BookingsTable({
  rows,
  showCustomer = true,
  caption,
}: {
  rows: readonly BookingRow[];
  showCustomer?: boolean;
  caption: string;
}) {
  const { ws, now } = useWorkspace();
  const next = (item: BookingRow) => nextAction(ws, item, now)?.label ?? "Nothing to do";
  return (
    <>
      <table className="w-full max-lg:hidden">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-[0.8125rem]">
          <tr>
            {[
              showCustomer ? "Customer" : "Request",
              "Vehicle",
              "Requested service",
              "Preferred date",
              "Status",
              "Next action",
            ].map((name) => (
              <th key={name} scope="col" className={th}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const { booking, customer, vehicle, services, when } = item;
            return (
              <tr key={booking.id} className={row}>
                <td className={td}>
                  <Link
                    to="/demo/crm/bookings/$bookingId"
                    params={{ bookingId: booking.id }}
                    className={rowLink}
                  >
                    {showCustomer ? customer.name : booking.ref}
                  </Link>
                </td>
                <td className={td}>{vehicleName(vehicle)}</td>
                <td className={td}>{services}</td>
                <td className={td}>
                  {formatSlot(when)}
                  <span className="block text-[0.8125rem] text-muted-foreground">
                    {dateNote(booking)}
                  </span>
                </td>
                <td className={td}>
                  <Badge tone={STATUS[booking.status].tone}>{STATUS[booking.status].label}</Badge>
                </td>
                <td className={td}>{next(item)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ul className="lg:hidden">
        {rows.map((item) => {
          const { booking, customer, vehicle, services, when } = item;
          const note = dateNote(booking);
          return (
            <li key={booking.id} className="border-t border-line first:border-t-0">
              <Link
                to="/demo/crm/bookings/$bookingId"
                params={{ bookingId: booking.id }}
                className="block px-4 py-3.5 active:bg-background sm:px-5"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-medium">{showCustomer ? customer.name : booking.ref}</span>
                  <Badge tone={STATUS[booking.status].tone}>{STATUS[booking.status].label}</Badge>
                </span>
                <span className="mt-1 block">
                  {services}, {vehicleName(vehicle)}
                </span>
                <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">
                  {note && `${note}: `}
                  {formatSlot(when)}
                </span>
                <span className="mt-1.5 block text-[0.8125rem]">
                  Next: <span className="font-medium">{next(item)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
