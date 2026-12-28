import { createFileRoute } from "@tanstack/react-router";
import { NotInDemo } from "@/components/demo/not-in-demo";
import { QuoteEditor } from "@/components/demo/quote-editor";
import { useWorkspace } from "@/components/demo/workspace";
import { bookingRows } from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/quotes/$quoteId")({ component: QuotePage });

function QuotePage() {
  const { ws } = useWorkspace();
  const { quoteId } = Route.useParams();
  const row = bookingRows(ws).find((r) => r.quote?.id === quoteId);
  // The key starts the form again from the saved lines whenever the quote changes.
  return row ? (
    <QuoteEditor key={row.quote?.updatedAt} row={row} />
  ) : (
    <NotInDemo what="quote" to="/demo/crm/quotes" />
  );
}
