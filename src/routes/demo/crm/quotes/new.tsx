import { createFileRoute } from "@tanstack/react-router";
import { NotInDemo } from "@/components/demo/not-in-demo";
import { QuoteEditor } from "@/components/demo/quote-editor";
import { useWorkspace } from "@/components/demo/workspace";
import { bookingRows } from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/quotes/new")({
  validateSearch: (search: Record<string, unknown>): { booking: string } => ({
    booking: typeof search["booking"] === "string" ? search["booking"] : "",
  }),
  component: NewQuote,
});

function NewQuote() {
  const { ws } = useWorkspace();
  const { booking } = Route.useSearch();
  const row = bookingRows(ws).find((r) => r.booking.id === booking);
  return row ? <QuoteEditor row={row} /> : <NotInDemo what="booking" to="/demo/crm/bookings" />;
}
