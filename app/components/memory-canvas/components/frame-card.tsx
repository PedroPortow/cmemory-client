import { useEffect } from "react"
import { useUpdateNodeInternals, type Node, type NodeProps } from "@xyflow/react"
import type { Frame } from "~/lib/protocol"
import CanvasCard from "./canvas-card"
import { VariableList } from "./variables-list"

export type FrameNode = Node<{ frame: Frame; active: boolean }, "frame">

export function FrameCard({ id, data }: NodeProps<FrameNode>) {
  const { frame, active } = data

  const updateNodeInternals = useUpdateNodeInternals()

  useEffect(() => updateNodeInternals(id), [id, frame, updateNodeInternals])

  const args = frame.args ?? []
  const locals = frame.locals ?? []
  const signature = args.map((a) => `${a.type} ${a.name}`).join(", ")

  const variables = [
    ...args.map((variable) => ({ variable, tag: "param" })),
    ...locals.map((variable) => ({ variable })),
  ]

  return (
    <CanvasCard
      className={
        active
          ? "border-memory-stack/50 ring-1 ring-memory-stack/15"
          : "border-border/70 shadow-none"
      }
    >
      <div
        className={`flex items-baseline gap-2 border-b border-border/60 px-2.5 py-2 ${active ? "bg-memory-stack/8" : "text-muted-foreground"}`}
      >
        {active && (
          <span className="size-1.5 shrink-0 translate-y-px rounded-full bg-memory-stack" />
        )}
        <span title={frame.function} className="truncate font-mono text-[13px] font-semibold">
          {frame.function}
        </span>
        <span className="truncate font-mono text-[11px] text-muted-foreground">({signature})</span>
        {/*{active && (
          <span className="ml-auto shrink-0 rounded bg-memory-stack/10 px-1.5 py-0.5 text-[10px] font-medium text-memory-stack">
            em execução
          </span>
        )}*/}
      </div>
      <VariableList variables={variables} />
    </CanvasCard>
  )
}
