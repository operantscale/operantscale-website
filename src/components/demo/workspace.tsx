import { createContext, use, useMemo, type ReactNode } from "react";
import type { Workspace } from "@/lib/demo/model";
import { formatMoney, todayOf } from "@/lib/demo/views";

type Value = { ws: Workspace; now: Date; today: string; money: (amount: number) => string };
const Context = createContext<Value | null>(null);

/** Gives the CRM screens the loaded workspace, so none of them has to handle it being absent. */
export function WorkspaceProvider({ ws, children }: { ws: Workspace; children: ReactNode }) {
  const value = useMemo(() => {
    const now = new Date();
    return {
      ws,
      now,
      today: todayOf(ws, now),
      money: (amount: number) => formatMoney(amount, ws.settings.currency),
    };
  }, [ws]);
  return <Context value={value}>{children}</Context>;
}

export function useWorkspace(): Value {
  const value = use(Context);
  if (!value) throw new Error("useWorkspace needs a WorkspaceProvider");
  return value;
}
