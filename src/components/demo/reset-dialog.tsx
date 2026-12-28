import { useState } from "react";
import { resetWorkspace } from "@/lib/demo/client";
import { RETENTION_HOURS } from "@/lib/demo/model";
import { Button, Dialog } from "./ui";

export function ResetDialog({ onClose }: { onClose: () => void }) {
  const [pending, setPending] = useState(false);
  return (
    <Dialog
      title="Reset this demo?"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Keep my changes
          </Button>
          <Button
            variant="danger"
            pending={pending}
            onClick={async () => {
              setPending(true);
              await resetWorkspace();
              onClose();
            }}
          >
            Reset demo
          </Button>
        </>
      }
    >
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Bookings, customers, quotes, notes and settings you added or changed are deleted.</li>
        <li>Photos you uploaded are deleted.</li>
        <li>The original sample records come back.</li>
      </ul>
      <p className="mt-3 text-muted-foreground">
        Only your own demo is affected. This can't be undone. Without a reset, everything is deleted{" "}
        {RETENTION_HOURS} hours after it was created.
      </p>
    </Dialog>
  );
}
