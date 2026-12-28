import { Link } from "@tanstack/react-router";
import { formatSlot } from "@/lib/demo/schedule";
import { STATUS, vehicleName, type BookingRow } from "@/lib/demo/views";
import { Badge } from "./ui";
import { useWorkspace } from "./workspace";

export const th = "px-3 py-2.5 text-left font-normal text-muted-foreground first:pl-5 last:pr-5";
export const td = "px-3 py-3 align-middle first:pl-5 last:pr-5";
/** Stretches a row's link over the whole row. */
export const rowLink = "font-medium whitespace-nowrap after:absolute after:inset-0 hover:underline";
export const row =
  "relative border-t border-line transition-colors duration-200 hover:bg-background";

/** Bookings as a table, or as a list of cards where a table would not fit. */
export function BookingsTable({
  rows,
  showCustomer = true,
  brief = false,
  caption,
}: {
  rows: readonly BookingRow[];
  showCustomer?: boolean;
  /** For a narrow panel: the service goes under the vehicle and the amount is left out. */
  brief?: boolean;
  caption: string;
}) {
  const { money } = useWorkspace();
  return (
    <>
      <table className="w-full max-md:hidden">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-[0.8125rem]">
          <tr>
            <th scope="col" className={th}>
              {showCustomer ? "Customer" : "Booking"}
            </th>
            <th scope="col" className={th}>
              Vehicle
            </th>
            {!brief && (
              <th scope="col" className={`${th} max-lg:hidden`}>
                Service
              </th>
            )}
            <th scope="col" className={th}>
              Date
            </th>
            {!brief && (
              <th scope="col" className={`${th} text-right max-xl:hidden`}>
                Amount
              </th>
            )}
            <th scope="col" className={th}>
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ booking, customer, vehicle, services, when, amount }) => (
            <tr key={booking.id} className={row}>
              <td className={td}>
                <Link
                  to="/demo/crm/bookings/$bookingId"
                  params={{ bookingId: booking.id }}
                  className={rowLink}
                >
                  {showCustomer ? customer.name : booking.ref}
                </Link>
                {showCustomer && (
                  <span className="block text-[0.8125rem] text-muted-foreground">
                    {booking.ref}
                  </span>
                )}
              </td>
              <td className={td}>
                {vehicleName(vehicle)}
                {brief && (
                  <span className="block text-[0.8125rem] text-muted-foreground">{services}</span>
                )}
              </td>
              {!brief && <td className={`${td} max-lg:hidden`}>{services}</td>}
              <td className={`${td} whitespace-nowrap`}>
                {formatSlot(when)}
                {!booking.confirmed && booking.status !== "cancelled" && (
                  <span className="block text-[0.8125rem] text-muted-foreground">Requested</span>
                )}
              </td>
              {!brief && (
                <td className={`${td} text-right tabular-nums max-xl:hidden`}>{money(amount)}</td>
              )}
              <td className={td}>
                <Badge tone={STATUS[booking.status].tone}>{STATUS[booking.status].label}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="md:hidden">
        {rows.map(({ booking, customer, vehicle, services, when }) => (
          <li key={booking.id} className="border-t border-line first:border-t-0">
            <Link
              to="/demo/crm/bookings/$bookingId"
              params={{ bookingId: booking.id }}
              className="block px-4 py-3.5 active:bg-background"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-medium">{showCustomer ? customer.name : booking.ref}</span>
                <Badge tone={STATUS[booking.status].tone}>{STATUS[booking.status].label}</Badge>
              </span>
              <span className="mt-1 block text-muted-foreground">
                {vehicleName(vehicle)}, {services}
              </span>
              <span className="mt-0.5 block text-[0.8125rem]">
                {formatSlot(when)}
                {!booking.confirmed && booking.status !== "cancelled" && (
                  <span className="text-muted-foreground"> (requested)</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
