import { useEffect, useRef } from "react";
import type { ConsoleEntry } from "~/routes/home/hooks/use-debug-session/types";

const colors: Record<ConsoleEntry["kind"], string> = {
  stdout: "text-foreground",
  info: "text-muted-foreground",
  error: "text-destructive",
};

export function OutputConsole({ entries }: { entries: ConsoleEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-3 py-2 text-xs tracking-widest text-primary">
        OUTPUT
      </div>
      <div
        ref={ref}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-2 text-xs"
      >
        {entries.map((e, i) => (
          <pre key={i} className={`whitespace-pre-wrap ${colors[e.kind]}`}>
            {e.text}
          </pre>
        ))}
      </div>
    </div>
  );
}
