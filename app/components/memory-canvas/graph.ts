import { MarkerType, type Edge } from "@xyflow/react"
import type { MemorySnapshot, Variable } from "~/lib/protocol"
import { handleId, parseAddress } from "./address"
import type { FrameNode, StaticNode } from "./components/frame-card"
import type { HeapNode } from "./components/heap-block-card"
import type { LaneNode } from "./components/lane-label"

export type MemoryNode = FrameNode | HeapNode | LaneNode | StaticNode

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

const LANE_HEIGHT = 44 // titulo da lane ate o primeiro card
const SECTION_GAP = 32 // entre a regiao estatica e a stack
const DEFAULT_HEIGHT = 120 // antes do react flow medir o no

// id compartilhado entre nos e arestas
function frameId(i: number): string {
  return `frame-${i}`
}

export function buildNodes(memory: MemorySnapshot | null): MemoryNode[] {
  const frames = memory?.frames ?? []
  const statics = memory?.statics ?? []
  const heap = memory?.heap ?? []

  const maxSize = Math.max(0, ...heap.map((block) => block.size))

  // y real vem do stackColumns
  const nodes: MemoryNode[] = [
    ...(statics.length
      ? [
          {
            id: "lane-static",
            type: "lane",
            position: { x: COLUMNS.stack.x, y: 0 },
            data: { title: "Estática", tone: "static", hint: `${statics.length} variáveis` },
          } satisfies LaneNode,
          {
            id: "static",
            type: "static",
            position: { x: COLUMNS.stack.x, y: 0 },
            data: { variables: statics },
          } satisfies StaticNode,
        ]
      : []),
    {
      id: "lane-stack",
      type: "lane",
      position: { x: COLUMNS.stack.x, y: 0 },
      data: {
        title: "Stack",
        tone: "stack",
        hint: frames.length ? `${frames.length} quadros` : "sem chamadas",
      },
    },
    {
      id: "lane-heap",
      type: "lane",
      position: { x: COLUMNS.heap.x, y: 0 },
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
    // buildNodes ja coloca cada no no x da sua coluna, aqui so muda o y
    const column = node.position.x === COLUMNS.heap.x ? "heap" : "stack"

    const isLane = node.type === "lane"
    const y = isLane && bottom[column] ? bottom[column] + SECTION_GAP : bottom[column]

    bottom[column] =
      y + (isLane ? LANE_HEIGHT : (node.measured?.height ?? DEFAULT_HEIGHT) + COLUMNS[column].gap)

    return node.position.y === y ? node : { ...node, position: { ...node.position, y } }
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

  const { frames, statics, heap } = memory ?? {}

  // regiao estatica fica na coluna da stack
  function visit(variable: Variable, node: string) {
    const address = parseAddress(variable.address)

    if (address && !targetsByAddress.has(address)) {
      targetsByAddress.set(address, { node, column: "stack", freed: false })
    }

    pointers.push(...collectPointers(variable, node, "stack"))
  }

  statics?.forEach((variable) => visit(variable, "static"))

  frames?.forEach((frame, i) => {
    const variables = [...(frame.args ?? []), ...(frame.locals ?? [])]

    variables.forEach((variable) => visit(variable, frameId(i)))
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
