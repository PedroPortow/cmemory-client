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
        "relative w-75 rounded-lg border bg-card shadow-sm",
        freed ? "border-dashed opacity-60" : "border-memory-heap/25",
      )}
    >
      <div className="relative px-2.5 py-2">
        {/* seta chega no inicio do bloco TODO: APONTAR PRO ELEMETNO DENTRO DO BLOCO...... */}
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
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "shrink-0 font-mono text-[13px] font-semibold",
              freed ? "text-muted-foreground" : "text-memory-heap",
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
              freed ? "bg-muted text-muted-foreground" : "bg-memory-heap/15 text-memory-heap",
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
  )
}

export { HeapBlockCard }
