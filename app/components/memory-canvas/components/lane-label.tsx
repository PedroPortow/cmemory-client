import type { Node, NodeProps } from "@xyflow/react"
import { GripVertical } from "lucide-react"

import { cn } from "~/lib/utils"

type LaneNode = Node<{ title: string; hint: string; tone: "static" | "stack" | "heap" }, "lane">

function LaneLabel({ data, draggable }: NodeProps<LaneNode>) {
  return (
    <div className="group flex w-[320px] flex-wrap items-baseline gap-x-2">
      {draggable && (
        <GripVertical
          aria-hidden="true"
          className="size-3.5 self-center text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
        />
      )}
      <span
        className={cn(
          "text-[11px] font-semibold tracking-[0.18em] uppercase",
          {
            static: "text-memory-static",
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
