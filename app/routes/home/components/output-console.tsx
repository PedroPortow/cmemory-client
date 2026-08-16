import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";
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
      <div className="flex shrink-0 items-center gap-2 border-b px-3 py-2">
        <Terminal className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-medium">Saída</span>
        {entries.length > 0 && (
          <span className="ml-auto text-[11px] text-muted-foreground">
            {entries.length} linhas
          </span>
        )}
      </div>
      <div
        ref={ref}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-xs"
      >
        {entries.length === 0 ? (
          <p className="text-muted-foreground/70">sem saída</p>
        ) : (
          entries.map((e, i) => (
            <pre key={i} className={`whitespace-pre-wrap ${colors[e.kind]}`}>
              {e.text}
            </pre>
          ))
        )}
      </div>
    </div>
  );
}
