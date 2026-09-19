import type { Node, NodeProps } from "@xyflow/react";
import type { HeapBlock } from "~/lib/protocol";
import { cn } from "~/lib/utils";
import Variable from "./variable";
import CanvasCard from "./components/canvas-card";

export type HeapNode = Node<
  { block: HeapBlock; index: number; maxSize: number },
  "heap"
>;

const a =
  "repeating-linear-gradient(45deg, transparent 0 5px, var(--border) 5px 6px)";

export function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block, index } = data;
  const freed = block.status === "freed";

  return (
    <CanvasCard
      className={cn(
        "relative w-75 rounded-lg border bg-card shadow-sm",
        freed ? "border-dashed opacity-60" : "border-heap/25",
      )}
    >
      <div className="px-2.5 py-2">
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "shrink-0 font-mono text-[13px] font-semibold",
              freed ? "text-muted-foreground" : "text-heap",
            )}
          >
            #{index + 1}
            {block.origin && ` ${block.origin}`}
          </span>
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            {freed ? "liberado" : "alocado"}
          </span>
          <span
            className={cn(
              "ml-auto shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px]",
              freed ? "bg-muted text-muted-foreground" : "bg-heap/15 text-heap",
            )}
          >
            {block.size} B
          </span>
        </div>
        <div className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground/60"></div>
      </div>
      {!freed && block.content && (
        <div className="border-t border-border/60 p-1.5">
          <Variable variable={block.content} showName={false} />
        </div>
      )}
    </CanvasCard>
  );
}
