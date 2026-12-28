import { useState } from "react";
import { openWorkspace } from "@/lib/demo/client";
import { Button, Problem } from "./ui";

/** Shown when the visitor's workspace could not be opened. */
export function LoadProblem({ message }: { message: string }) {
  const [pending, setPending] = useState(false);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <Problem>{message}</Problem>
      <Button
        variant="secondary"
        pending={pending}
        onClick={async () => {
          setPending(true);
          await openWorkspace();
          setPending(false);
        }}
      >
        Try again
      </Button>
    </div>
  );
}
