import type { Node, NodeProps } from "@xyflow/react"
import { GripVertical } from "lucide-react"
import type { HeapBlock } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import Variable from "./variable/variable"
import { TargetHandles } from "./variable/target-handles"
import CanvasCard from "./canvas-card"
import { parseAddress } from "../address"

export type HeapNode = Node<{ block: HeapBlock; index: number; maxSize: number }, "heap">

const a = "repeating-linear-gradient(45deg, transparent 0 5px, var(--border) 5px 6px)"

function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block } = data
  const freed = block.status === "freed"
  const addr = parseAddress(block.address)

  return (
    <CanvasCard
      className={cn(
        "group relative w-75 rounded-lg border bg-card py-2 pr-3 pl-6 shadow-sm",
        freed ? "border-dashed opacity-60" : "border-memory-heap/25",
      )}
    >
      <GripVertical
        aria-hidden="true"
        className="absolute top-2.5 left-1.5 size-3.5 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
      />
      {addr && (
        <div className="absolute inset-x-0 top-0 h-8 max-h-full">
          <TargetHandles address={addr} />
        </div>
      )}
      {!freed && block.content && <Variable variable={block.content} showName={false} />}
    </CanvasCard>
  )
}

export { HeapBlockCard }
