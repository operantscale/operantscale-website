import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { useState } from "react";
import { BarList, WeeklyColumns } from "@/components/demo/charts";
import { Card, Empty, PageTitle, Panel, Segments } from "@/components/demo/ui";
import { useWorkspace } from "@/components/demo/workspace";
import { report } from "@/lib/demo/views";

export const Route = createFileRoute("/demo/crm/reports")({ component: Reports });

const RANGES = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "all", label: "All time" },
] as const;

function Reports() {
  const { ws, now } = useWorkspace();
  const [range, setRange] = useState<(typeof RANGES)[number]["value"]>("90");
  const r = report(ws, now, range === "all" ? null : Number(range));
  const body = "p-4 sm:p-5";
  return (
    <>
      <PageTitle
        title="Business Insights"
        intro="Counted from the records in this demo: the samples and anything you add."
        actions={<Segments label="Period" options={RANGES} value={range} onChange={setRange} />}
      />
      {r.total === 0 ? (
        <Card>
          <Empty icon={BarChart3} title="No requests in this period">
            Choose a longer period to see figures.
          </Empty>
        </Card>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <Panel title={`Booking requests: ${r.total}`}>
            <div className={body}>
              <WeeklyColumns items={r.volume} unit="requests" />
            </div>
          </Panel>
          <Panel
            title={`Appointments: ${r.appointments.reduce((sum, week) => sum + week.value, 0)}`}
          >
            <div className={body}>
              <WeeklyColumns items={r.appointments} unit="appointments" />
            </div>
          </Panel>
          <div className="grid gap-5">
            <Panel title="Requests by current status">
              <div className={body}>
                <BarList items={r.statuses} unit="requests" />
              </div>
            </Panel>
            <Panel title="Tasks">
              <div className={body}>
                <BarList items={r.followUps} unit="tasks" />
              </div>
            </Panel>
          </div>
          <div className="grid gap-5">
            <Panel title="Most requested services">
              <div className={body}>
                <BarList items={r.services} unit="requests" />
              </div>
            </Panel>
            <Panel title="What happened to requests">
              <div className={body}>
                <BarList items={r.enquiries} unit="requests" />
              </div>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
