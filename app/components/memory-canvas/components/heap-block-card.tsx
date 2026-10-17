import type { Node, NodeProps } from "@xyflow/react"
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
        "relative w-75 rounded-lg border bg-card shadow-sm px-3 py-2",
        freed ? "border-dashed opacity-60" : "border-memory-heap/25",
      )}
    >
      {addr && <TargetHandles address={addr} />}
      {!freed && block.content && (
        <Variable variable={block.content} showName={false} />
        )}
    </CanvasCard>
  )
}

export { HeapBlockCard }
