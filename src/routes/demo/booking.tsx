import { createFileRoute } from "@tanstack/react-router";
import { BookingApp } from "@/components/demo/booking-app";
import { BookingShell } from "@/components/demo/shell";
import { useOpenWorkspace } from "@/lib/demo/client";
import { getBreadcrumbSchema, jsonLd, pageHead } from "@/lib/seo";

const PATH = "/demo/booking";

export const Route = createFileRoute("/demo/booking")({
  head: () => ({
    ...pageHead({
      title: "Detailing Booking System Demo | OperantScale",
      description:
        "Try the booking form a detailing customer would use: vehicle, services, add-ons, photos and an appointment time. Sample data, no account needed.",
      path: PATH,
    }),
    scripts: [
      jsonLd(
        getBreadcrumbSchema([
          { name: "Demo", path: "/demo" },
          { name: "Booking System", path: PATH },
        ]),
      ),
    ],
  }),
  component: BookingDemoPage,
});

function BookingDemoPage() {
  useOpenWorkspace("booking");
  return (
    <BookingShell>
      <BookingApp />
    </BookingShell>
  );
}
