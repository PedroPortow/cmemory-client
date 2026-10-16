import { Handle, Position, type Node, type NodeProps } from "@xyflow/react"
import type { HeapBlock } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import Variable from "./variable/variable"
import CanvasCard from "./canvas-card"
import { parseAddress, handleId } from "../address"

export type HeapNode = Node<{ block: HeapBlock; index: number; maxSize: number }, "heap">

const a = "repeating-linear-gradient(45deg, transparent 0 5px, var(--border) 5px 6px)"

function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block, index } = data
  const freed = block.status === "freed"
  const addr = parseAddress(block.address)

  return (
    <CanvasCard
      className={cn(
        "relative w-75 rounded-lg border bg-card shadow-sm px-3 py-2",
        freed ? "border-dashed opacity-60" : "border-memory-heap/25",
      )}
    >
      {addr && (
        <>
          <Handle
            type="target"
            id={handleId(addr, "left")}
            position={Position.Left}
            className="size-1! min-h-0! min-w-0! border-0! bg-transparent!"
          />
          <Handle
            type="target"
            id={handleId(addr, "right")}
            position={Position.Right}
            className="size-1! min-h-0! min-w-0! border-0! bg-transparent!"
          />
        </>
      )}
      <div className="flex justify-between items-center mb-2">
        <span
          className={cn(
            "shrink-0 font-mono text-[13px] font-semibold",
            freed ? "text-muted-foreground" : "text-memory-heap",
          )}
        >
          {block.origin && ` ${block.origin}`}
        </span>
        <span
          className={cn(
            "ml-auto shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px]",
            freed ? "bg-muted text-muted-foreground" : "bg-memory-heap/15 text-memory-heap",
          )}
        >
          {block.size} B
        </span>
      </div>
      {!freed && block.content && (
        <Variable variable={block.content} showName={false} />
        )}
    </CanvasCard>
  )
}

export { HeapBlockCard }
