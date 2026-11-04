import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  getViewportForBounds,
  Panel as FlowPanel,
  ReactFlow,
  type Edge,
  type NodeChange,
  type OnNodeDrag,
  type ReactFlowInstance,
  type XYPosition,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Maximize } from "lucide-react"
import { Button } from "~/components/ui/button"
import type { MemorySnapshot } from "~/lib/protocol"
import { HeapBlockCard } from "./components/heap-block-card"
import { LaneLabel } from "./components/lane-label"
import { buildEdges, buildNodes, columnOf, findArrows, layout, type MemoryNode } from "./graph"
import { DiffContext } from "./contexts/diff-context"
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

function MemoryCanvas({
  memory,
  diff,
  inset,
}: {
  memory: MemorySnapshot | null
  diff: Set<string>
  // largura coberta pela coluna flutuante na esquerda
  inset: RefObject<number>
}) {
  const flow = useRef<ReactFlowInstance<MemoryNode, Edge> | null>(null)
  const container = useRef<HTMLDivElement>(null)
  // ultimo enquadramento automatico: true = com memoria, false = quadro vazio
  const fitted = useRef<boolean | null>(null)
  // posição que o usuário deu a cada bloco, mantida entre snapshots enquanto o bloco existir
  const pinned = useRef(new Map<string, XYPosition>())
  // a stack se move como um bloco so, pra continuar empilhada
  const stackOffset = useRef<XYPosition>({ x: 0, y: 0 })
  // offset e posicao do no no inicio do arraste da stack
  const stackDrag = useRef<{ offset: XYPosition; position: XYPosition } | null>(null)

  const baseNodes = useMemo(() => buildNodes(memory), [memory])
  const arrows = useMemo(() => findArrows(memory), [memory])

  const [renderedNodes, setRenderedNodes] = useState<MemoryNode[]>(baseNodes)

  const edges = useMemo(
    () => buildEdges(arrows, diff, renderedNodes),
    [arrows, diff, renderedNodes],
  )

  useEffect(() => {
    if (!memory) {
      pinned.current.clear()
      stackOffset.current = { x: 0, y: 0 }
    }

    setRenderedNodes((current) => {
      const previous = new Map(current.map((node) => [node.id, node]))

      return layout(
        baseNodes.map((node) => {
          const existing = previous.get(node.id)

          return { ...node, measured: existing?.measured }
        }),
        arrows,
        pinned.current,
        stackOffset.current,
      )
    })
  }, [baseNodes, arrows, memory])

  const onNodeDragStart: OnNodeDrag<MemoryNode> = useCallback((_, node) => {
    stackDrag.current =
      columnOf(node) === "stack" ? { offset: stackOffset.current, position: node.position } : null
  }, [])

  const onNodesChange = useCallback(
    (changes: NodeChange<MemoryNode>[]) => {
      changes.forEach((change) => {
        if (change.type !== "position" || !change.position) return

        const drag = stackDrag.current

        if (!drag) {
          pinned.current.set(change.id, change.position)
          return
        }

        stackOffset.current = {
          x: drag.offset.x + change.position.x - drag.position.x,
          y: drag.offset.y + change.position.y - drag.position.y,
        }
      })

      setRenderedNodes((current) =>
        layout(applyNodeChanges(changes, current), arrows, pinned.current, stackOffset.current),
      )
    },
    [arrows],
  )

  const centerView = useCallback(() => {
    const instance = flow.current
    const box = container.current
    if (!instance || !box) return

    // enquadra no espaco livre a direita da coluna flutuante
    const { x, y, zoom } = getViewportForBounds(
      instance.getNodesBounds(instance.getNodes()),
      box.clientWidth - inset.current,
      box.clientHeight,
      0.2,
      1,
      0.18,
    )

    instance.setViewport({ x: x + inset.current, y, zoom }, { duration: 250 })
  }, [inset])

  useEffect(() => {
    if (fitted.current === !!memory) return

    const isLayoutReady =
      renderedNodes.length === baseNodes.length &&
      renderedNodes.every(
        (node, index) => node.data === baseNodes[index].data && node.measured?.height,
      )

    // esperar react flow calular todos os nos... isso evita um bug que nem todos nos ficam posicionados corretamente
    if (!isLayoutReady) return

    const frame = requestAnimationFrame(() => {
      centerView()
      fitted.current = !!memory
    })

    return () => cancelAnimationFrame(frame)
  }, [memory, renderedNodes, baseNodes, centerView])

  return (
    <div
      ref={container}
      data-surface="memory"
      className="absolute inset-0 bg-memory text-memory-foreground"
    >
      <DiffContext value={diff}>
        <ReactFlow<MemoryNode, Edge>
          nodes={renderedNodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodesChange={onNodesChange}
          onNodeDragStart={onNodeDragStart}
          onInit={(instance) => (flow.current = instance)}
          minZoom={0.2}
          maxZoom={1.5}
          nodesDraggable={false}
          nodesConnectable={false}
          // no selecionado anda com as setas, que aqui navegam entre passos
          elementsSelectable={false}
          panActivationKeyCode={null}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1.5}
            color="var(--memory-dot)"
          />
          <FlowPanel
            position="top-right"
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
          >
            {memory && (
              <>
                <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono">←</kbd>
                <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono">→</kbd>
                <span className="mr-2">retroceder/avançar</span>
              </>
            )}
            <Button variant="outline" size="sm" onClick={centerView}>
              <Maximize aria-hidden="true" />
            </Button>
          </FlowPanel>
          <Controls position="bottom-right" showInteractive={false} showFitView={false} />
        </ReactFlow>
      </DiffContext>
    </div>
  )
}

export { MemoryCanvas }
