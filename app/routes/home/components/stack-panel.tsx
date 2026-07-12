import type { Frame, MemorySnapshot } from "~/lib/protocol";
import { Badge } from "~/components/ui/badge";
import { PanelHeader } from "./panel-header";
import { VariableCard } from "./variable-card";

interface StackPanelProps {
  fn: string | null;
  memory: MemorySnapshot | null;
}

function FrameCard({ frame, active }: { frame: Frame; active: boolean }) {
  const signature = (frame.args ?? [])
    .map((a) => `${a.type} ${a.name}`)
    .join(", ");

  return (
    <div
      className={`rounded-sm border bg-card ${active ? "border-primary/50" : "opacity-60"}`}
    >
      <div className="flex items-baseline gap-2 border-b px-2 py-1.5">
        <span className="text-sm font-medium">{frame.function}</span>
        <span className="text-xs text-muted-foreground">({signature})</span>
        {active ? (
          <Badge variant="outline" className="ml-auto shrink-0 text-primary">
            ▲ active · {frame.function}:{frame.line}
          </Badge>
        ) : (
          <span className="ml-auto text-xs text-muted-foreground">●</span>
        )}
      </div>
      <div className="space-y-1.5 p-1.5">
        {(frame.locals ?? []).map((v) => (
          <VariableCard key={v.name} v={v} />
        ))}
      </div>
    </div>
  );
}

export function StackPanel({ fn, memory }: StackPanelProps) {
  const frames = memory?.frames ?? [];

  return (
    <div className="flex min-h-0 flex-col">
      <PanelHeader
        title="CALL STACK"
        hint={fn ? `paused in ${fn}` : undefined}
      />
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
        {frames.map((frame, i) => (
          <FrameCard key={i} frame={frame} active={i === 0} />
        ))}
        {frames.length > 0 && (
          <p className="pt-1 text-center text-xs tracking-widest text-muted-foreground">
            ∇ stack base
          </p>
        )}
      </div>
    </div>
  );
}
