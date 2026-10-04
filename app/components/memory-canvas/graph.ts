import { MarkerType, type Edge } from "@xyflow/react"
import type { MemorySnapshot, Variable } from "~/lib/protocol"
import { handleId, parseAddress } from "./address"
import type { FrameNode } from "./components/frame-card"
import type { HeapNode } from "./components/heap-block-card"
import type { LaneNode } from "./components/lane-label"

export type MemoryNode = FrameNode | HeapNode | LaneNode

type Column = "stack" | "heap"

interface Target {
  node: string
  column: Column
  freed: boolean
}

interface PointerNode {
  addr: string
  value: string
  node: string
  column: Column
}

const COLUMNS = {
  stack: { x: 0, gap: 8 },
  heap: { x: 440, gap: 24 },
}

const LANE_Y = -44
const DEFAULT_HEIGHT = 120 // antes do react flow medir o no

// id compartilhado entre nos e arestas
function frameId(i: number): string {
  return `frame-${i}`
}

export function buildNodes(memory: MemorySnapshot | null): MemoryNode[] {
  const frames = memory?.frames ?? []
  const heap = memory?.heap ?? []

  const maxSize = Math.max(0, ...heap.map((block) => block.size))

  // y real vem do stackColumns
  const nodes: MemoryNode[] = [
    {
      id: "lane-stack",
      type: "lane",
      position: { x: COLUMNS.stack.x, y: LANE_Y },
      data: {
        title: "Stack",
        tone: "stack",
        hint: frames.length ? `${frames.length} quadros` : "sem chamadas",
      },
    },
    {
      id: "lane-heap",
      type: "lane",
      position: { x: COLUMNS.heap.x, y: LANE_Y },
      data: {
        title: "Heap",
        tone: "heap",
        hint: heap.length ? `${heap.length} blocos` : "sem alocações",
      },
    },
    ...frames.map((frame, i): FrameNode => ({
      id: frameId(i),
      type: "frame",
      position: { x: COLUMNS.stack.x, y: 0 },
      data: { frame, active: i === 0 },
    })),
    ...heap.map((block, i): HeapNode => ({
      id: block.id,
      type: "heap",
      position: { x: COLUMNS.heap.x, y: 0 },
      data: { block, index: i, maxSize },
    })),
  ]

  return stackColumns(nodes)
}

// empilha cada coluna usando a altura ja medida pelo react flow.
// devolve o mesmo objeto quando a posicao nao muda pra nao re-renderizar o no
export function stackColumns(nodes: MemoryNode[]): MemoryNode[] {
  const bottom = { stack: 0, heap: 0 }

  return nodes.map((node) => {
    if (node.type !== "frame" && node.type !== "heap") return node

    const column = node.type === "frame" ? "stack" : "heap"

    const { x, gap } = COLUMNS[column]
    const y = bottom[column]

    bottom[column] += (node.measured?.height ?? DEFAULT_HEIGHT) + gap

    return node.position.x === x && node.position.y === y ? node : { ...node, position: { x, y } }
  })
}

function collectPointers(variable: Variable, node: string, column: Column): PointerNode[] {
  const current =
    variable.kind === "pointer"
      ? [{ addr: variable.address, value: variable.value, node, column }]
      : []

  return [
    ...current,
    ...(variable.fields ?? []).flatMap((field) => collectPointers(field, node, column)),
  ]
}

export function buildEdges(memory: MemorySnapshot | null): Edge[] {
  const targetsByAddress = new Map<string, Target>() // Map endereço -> NÓ
  const pointers: PointerNode[] = []
  const edges: Edge[] = []

  const { frames, heap } = memory ?? {}

  ;(frames ?? []).forEach((frame, i) => {
    const variables = [...(frame.args ?? []), ...(frame.locals ?? [])]

    variables.forEach((variable) => {
      const address = parseAddress(variable.address)

      if (address && !targetsByAddress.has(address)) {
        targetsByAddress.set(address, {
          node: frameId(i),
          column: "stack",
          freed: false,
        })
      }

      pointers.push(...collectPointers(variable, frameId(i), "stack"))
    })
  })

  ;(heap ?? []).forEach((block) => {
    const address = parseAddress(block.address)
    const freed = block.status === "freed"

    if (address && !targetsByAddress.has(address)) {
      targetsByAddress.set(address, { node: block.id, column: "heap", freed })
    }

    // conteudo de bloco liberado nao e renderizado
    if (block.content && !freed) {
      pointers.push(...collectPointers(block.content, block.id, "heap"))
    }
  })

  pointers.forEach((pointer) => {
    const addr = parseAddress(pointer.addr)
    const value = parseAddress(pointer.value)

    const target = value ? targetsByAddress.get(value) : undefined

    if (!addr || !value || !target) return

    const isSameColumn = pointer.column === target.column
    const sourceSide = pointer.column === "stack" || isSameColumn ? "right" : "left"
    const targetSide = isSameColumn ? "right" : target.column === "heap" ? "left" : "right"

    const stroke = target.freed
      ? "var(--memory-freed)"
      : pointer.column === "stack"
        ? "var(--memory-stack)"
        : "var(--memory-heap)"

    edges.push({
      id: `${addr}->${value}`,
      source: pointer.node,
      sourceHandle: handleId(addr, sourceSide),
      target: target.node,
      targetHandle: handleId(value, targetSide),
      type: isSameColumn ? "bow" : "default",
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
      animated: true,
      style: { stroke, strokeWidth: 1.5 },
    })
  })

  return edges
}
