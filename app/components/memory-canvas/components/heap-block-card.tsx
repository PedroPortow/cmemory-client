import type { Node, NodeProps } from "@xyflow/react"
import { GripVertical } from "lucide-react"
import type { HeapBlock } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import Variable from "./variable/variable"
import { ArrayElements } from "./variable/array-elements"
import { TargetHandles } from "./variable/target-handles"
import { VariableList } from "./variables-list"
import CanvasCard from "./canvas-card"
import { parseAddress } from "../address"

export type HeapNode = Node<{ block: HeapBlock }, "heap">

function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block } = data
  const content = block.content
  const freed = block.status === "freed"

  const addr = parseAddress(block.address)

  return (
    <CanvasCard
      className={cn(
        "group",
        freed ? "border-dashed border-memory-freed text-muted-foreground" : "border-memory-heap/40",
      )}
    >
      <div
        className={cn(
          "relative flex items-baseline gap-2 border-b border-border/60 px-2.5 py-2",
          !freed && "bg-memory-heap/8",
        )}
      >
        {addr && <TargetHandles address={addr} />}
        <GripVertical
          aria-hidden="true"
          className="size-3.5 shrink-0 self-center text-muted-foreground/40 transition-colors group-hover:text-muted-foreground"
        />
        <span className="truncate font-mono text-[13px] font-semibold">{content?.type}</span>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{block.size} B</span>
        {freed && (
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[11px] text-muted-foreground">
            liberado
          </span>
        )}
        <span className="ml-auto shrink-0 font-mono text-[11px] text-muted-foreground">
          {block.address}
        </span>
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
      ) : (
        content && (
          <div className="px-3 py-2">
            <Variable variable={content} showName={false} />
          </div>
        )
      )}
    </CanvasCard>
  )
}

export { HeapBlockCard }
