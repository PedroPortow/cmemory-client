import { use } from "react"
import { Position, type Node, type NodeProps } from "@xyflow/react"
import { GripVertical } from "lucide-react"
import type { HeapBlock } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import { ArrayElements } from "./variable/array-elements"
import { PointerDot } from "./variable/pointer-dot"
import { TargetHandles } from "./variable/target-handles"
import { VariableList } from "./variables-list"
import CanvasCard from "./canvas-card"
import { handleId, parseAddress } from "../address"
import { AddressContext } from "../contexts/address-context"

export type HeapNode = Node<{ block: HeapBlock }, "heap">

function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block } = data
  const content = block.content
  const freed = block.status === "freed"

  const addr = parseAddress(block.address)
  const showAddress = use(AddressContext)

  const isPointer = content?.kind === "pointer"
  const target = isPointer ? parseAddress(content.value) : null

  const hasBody = content?.kind === "struct" || content?.kind === "array"

  return (
    <CanvasCard
      className={cn(
        "group",
        freed ? "border-dashed border-memory-freed text-muted-foreground" : "border-memory-heap/40",
      )}
    >
      <div
        className={cn(
          "relative flex items-baseline gap-2 px-2.5 py-2",
          hasBody ? "rounded-t-lg border-b border-border/60" : "rounded-lg",
          !freed && "bg-memory-heap/8",
        )}
      >
        {addr && <TargetHandles address={addr} />}
        {addr && isPointer && (
          <>
            <PointerDot id={handleId(addr, "left")} position={Position.Left} />
            <PointerDot id={handleId(addr, "right")} position={Position.Right} />
          </>
        )}
        <GripVertical
          aria-hidden="true"
          className="size-3.5 shrink-0 self-center text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
        />
        <div className="flex min-w-0 flex-col">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-mono text-[13px] font-semibold">{content?.type}</span>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{block.size} B</span>
            {freed && (
              <span className="shrink-0 rounded bg-muted px-1 font-mono text-[11px] text-muted-foreground">
                liberado
              </span>
            )}
          </div>
          {showAddress && addr && (
            <span title={block.address} className="font-mono text-[11px] text-muted-foreground tabular-nums">
              @0x{addr}
            </span>
          )}
        </div>
        {content && !hasBody && (isPointer && !target
          ? <span className="ml-auto shrink-0 rounded bg-muted px-1 font-mono text-[11px] text-muted-foreground">
              NULL
            </span>
          : <span
              title={content.value}
              className={cn(
                "ml-auto min-w-0 shrink truncate font-mono text-[13px]",
                isPointer && "text-xs text-muted-foreground",
              )}
            >
              {target ? `0x${target}` : content.value}
            </span>
          )}
      </div>
      {content?.kind === "struct" ? (
        <VariableList
          variables={(content.fields ?? []).map((variable) => ({ variable }))}
          className="rounded-b-lg"
        />
      ) : content?.kind === "array" ? (
        <div className="px-3 py-2">
          <ArrayElements elements={content.fields ?? []} />
        </div>
      ) : null}
    </CanvasCard>
  )
}

export { HeapBlockCard }
