import { useId, type ReactNode } from "react";
import { ChevronRight, Terminal } from "lucide-react";
import { Panel } from "~/components/ui/panel";
import { cn } from "~/lib/utils";
import type { ConsoleEntry } from "~/routes/home/hooks/use-debug-session";

const colors: Record<ConsoleEntry["kind"], string> = {
  stdout: "text-foreground",
  info: "text-muted-foreground",
  error: "text-destructive",
};

export function OutputConsole({
  entries,
  input,
  open,
  onToggle,
}: {
  entries: ConsoleEntry[];
  input: ReactNode;
  open: boolean;
  onToggle: () => void;
}) {
  const contentId = useId();

  return (
    <Panel className="flex h-full min-h-0 flex-col">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={contentId}
        title={open ? "Recolher saída" : "Expandir saída"}
        className="flex h-9 w-full shrink-0 items-center gap-2 px-3 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60"
      >

        <Terminal className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-medium">Terminal</span>
        <span className="text-[11px] text-muted-foreground">
          {entries.length}
        </span>
      </button>

      <div
        id={contentId}
        hidden={!open}
        className="min-h-0 flex-1 overflow-auto border-t sm:grid sm:grid-cols-[minmax(160px,1fr)_2fr]"
      >
        {input}
        <div className="min-h-0 overflow-auto px-3 py-2 font-mono text-xs">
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
    </Panel>
  );
}
