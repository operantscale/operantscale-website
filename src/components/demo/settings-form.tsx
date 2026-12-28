import { useState } from "react";
import { act } from "@/lib/demo/client";
import type { Settings } from "@/lib/demo/model";
import { Button, Problem } from "./ui";
import { useWorkspace } from "./workspace";

/** State and saving shared by the settings pages: edit a few settings, then save them together. */
export function useSettings<K extends keyof Settings>(...keys: K[]) {
  const { ws } = useWorkspace();
  const saved = Object.fromEntries(keys.map((key) => [key, ws.settings[key]])) as Pick<Settings, K>;
  const [form, setForm] = useState(saved);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const changed = JSON.stringify(form) !== JSON.stringify(saved);
  const set = (change: Partial<Pick<Settings, K>>) => {
    setForm((current) => ({ ...current, ...change }));
    setProblem(null);
  };
  const save = async () => {
    setPending(true);
    const result = await act(
      { type: "save_settings", settings: form as Partial<Settings> as never },
      { quiet: true, done: "Settings saved" },
    );
    setPending(false);
    if (!result.ok) setProblem(result.message);
  };
  const bar = (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <Button pending={pending} disabled={!changed} onClick={() => void save()}>
        Save settings
      </Button>
      {changed && (
        <Button variant="ghost" onClick={() => setForm(saved)}>
          Discard changes
        </Button>
      )}
      {problem && <Problem>{problem}</Problem>}
    </div>
  );
  return { form, set, bar };
}
