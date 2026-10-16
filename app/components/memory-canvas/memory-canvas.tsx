import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  Panel as FlowPanel,
  ReactFlow,
  type Edge,
  type NodeChange,
  type ReactFlowInstance,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Maximize } from "lucide-react"
import { Button } from "~/components/ui/button"
import { Panel } from "~/components/ui/panel"
import type { MemorySnapshot } from "~/lib/protocol"
import { HeapBlockCard } from "./components/heap-block-card"
import { LaneLabel } from "./components/lane-label"
import { buildEdges, buildNodes, stackColumns, type MemoryNode } from "./graph"
import { DiffContext } from "./diff-context"
import { FrameCard } from "./components/frame-card"
import { BowEdge } from "./components/bow-edge"
import { StaticCard } from "./components/static-card"

const EDGE_TYPES = { bow: BowEdge }

const NODE_TYPES = {
  frame: FrameCard,
  heap: HeapBlockCard,
  lane: LaneLabel,
  static: StaticCard,
}

function MemoryCanvas({ memory, diff }: { memory: MemorySnapshot | null; diff: Set<string> }) {
  const flow = useRef<ReactFlowInstance<MemoryNode, Edge> | null>(null)
  const initialViewportFitDone = useRef(false)

  const baseNodes = useMemo(() => buildNodes(memory), [memory])
  const edges = useMemo(() => buildEdges(memory), [memory])

  const [renderedNodes, setRenderedNodes] = useState<MemoryNode[]>(baseNodes)

  useEffect(() => {
    if (!memory) {
      initialViewportFitDone.current = false
    }

    setRenderedNodes((current) => {
      const previous = new Map(current.map((node) => [node.id, node]))

      return stackColumns(
        baseNodes.map((node) => {
          const existing = previous.get(node.id)

          return { ...node, measured: existing?.measured }
        }),
      )
    })
  }, [baseNodes, memory])

  const onNodesChange = useCallback((changes: NodeChange<MemoryNode>[]) => {
    const nonPositionChanges = changes.filter((change) => change.type !== "position")

    if (!nonPositionChanges.length) return

    setRenderedNodes((current) => stackColumns(applyNodeChanges(nonPositionChanges, current)))
  }, [])

  const centerView = useCallback(() => {
    flow.current?.fitView({ padding: 0.18, duration: 250, maxZoom: 1 })
  }, [])

  useEffect(() => {
    if (!memory || initialViewportFitDone.current) return

    const isLayoutReady =
      renderedNodes.length === baseNodes.length &&
      renderedNodes.every(
        (node, index) => node.data === baseNodes[index].data && node.measured?.height,
      )

    // esperar react flow calular todos os nos... isso evita um bug que nem todos nos ficam posicionados corretamente
    if (!isLayoutReady) return

    const frame = requestAnimationFrame(() => {
      centerView()
      initialViewportFitDone.current = true
    })

    return () => cancelAnimationFrame(frame)
  }, [memory, renderedNodes, baseNodes, centerView])

  return (
    <Panel
      data-surface="memory"
      className="relative h-full min-h-0 bg-memory text-memory-foreground"
    >
      <DiffContext value={diff}>
        <ReactFlow<MemoryNode, Edge>
          nodes={renderedNodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodesChange={onNodesChange}
          onInit={(instance) => (flow.current = instance)}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
          minZoom={0.2}
          maxZoom={1.5}
          nodesDraggable={false}
          nodesConnectable={false}
          panActivationKeyCode={null}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={18}
            size={1}
            color="var(--memory-dot)"
          />
          <FlowPanel position="top-right">
            <Button variant="outline" size="sm" onClick={centerView}>
              <Maximize aria-hidden="true" />
            </Button>
          </FlowPanel>
          {memory && (
            <FlowPanel
              position="bottom-left"
              className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
            >
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono">←</kbd>
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono">→</kbd>
              retroceder/avançar
            </FlowPanel>
          )}
          <Controls position="bottom-right" showInteractive={false} showFitView={false} />
        </ReactFlow>
      </DiffContext>
    </Panel>
  )
}

export { MemoryCanvas }
