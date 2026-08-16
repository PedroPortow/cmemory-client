import type { Node, NodeProps } from "@xyflow/react";
import type { Frame } from "~/lib/protocol";
import { cn } from "~/lib/utils";
import { VariableCard } from "./variable-card";

export type FrameNode = Node<{ frame: Frame; active: boolean }, "frame">;

export function FrameCard({ data }: NodeProps<FrameNode>) {
  const { frame, active } = data;
  const signature = (frame.args ?? [])
    .map((a) => `${a.type} ${a.name}`)
    .join(", ");
  const locals = frame.locals ?? [];

  return (
    <div
      className={cn(
        "w-[320px] rounded-lg border bg-card shadow-sm transition-colors",
        active ? "border-primary/40 ring-1 ring-primary/15" : "opacity-70",
      )}
    >
      <div className="flex items-baseline gap-2 border-b border-border/60 px-2.5 py-2">
        {active && (
          <span className="size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-primary" />
        )}
        <span className="font-mono text-[13px] font-semibold">
          {frame.function}
        </span>
        <span className="truncate font-mono text-[11px] text-muted-foreground">
          ({signature})
        </span>
        {active && (
          <span className="ml-auto shrink-0 font-mono text-[11px] text-primary">
            :{frame.line}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5 p-2">
        {locals.length === 0 ? (
          <p className="px-1 py-0.5 text-[11px] text-muted-foreground">
            sem variáveis locais
          </p>
        ) : (
          locals.map((v) => <VariableCard key={v.name} v={v} />)
        )}
      </div>
    </div>
  );
}
