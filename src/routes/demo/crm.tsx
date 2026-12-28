import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CrmShell } from "@/components/demo/shell";
import { useOpenWorkspace } from "@/lib/demo/client";

/* Frame for every CRM screen. The screens show one visitor's private records, so they stay out of
   search results; /demo is the page that describes them. */
export const Route = createFileRoute("/demo/crm")({
  head: () => ({
    meta: [
      { title: "Detailing CRM Demo | OperantScale" },
      {
        name: "description",
        content: "An interactive CRM demo for detailing businesses, filled with sample records.",
      },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: CrmLayout,
});

function CrmLayout() {
  useOpenWorkspace("crm");
  return (
    <CrmShell>
      <Outlet />
    </CrmShell>
  );
}
