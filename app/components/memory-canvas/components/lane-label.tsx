import type { Node, NodeProps } from "@xyflow/react"

import { cn } from "~/lib/utils"

type LaneNode = Node<{ title: string; hint: string; tone: "globals" | "stack" | "heap" }, "lane">

function LaneLabel({ data }: NodeProps<LaneNode>) {
  return (
    <div className="flex w-[320px] flex-wrap items-baseline gap-x-2">
      <span
        className={cn(
          "text-[11px] font-semibold tracking-[0.18em] uppercase",
          {
            globals: "text-memory-global",
            stack: "text-memory-stack",
            heap: "text-memory-heap",
          }[data.tone],
        )}
      >
        {data.title}
      </span>
      <span className="text-[11px] text-muted-foreground">{data.hint}</span>
    </div>
  )
}

export { LaneLabel, type LaneNode }
