import type { Node, NodeProps } from "@xyflow/react";

import { cn } from "~/lib/utils";

export type LaneNode = Node<
  { title: string; hint: string; tone: "stack" | "heap" },
  "lane"
>;

export function LaneLabel({ data }: NodeProps<LaneNode>) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span
        className={cn(
          "text-[11px] font-semibold tracking-[0.18em] uppercase",
          data.tone === "heap" ? "text-heap" : "text-primary",
        )}
      >
        {data.title}
      </span>
      <span className="text-[11px] text-muted-foreground">{data.hint}</span>
    </div>
  );
}
