import { MarkerType, type Edge } from "@xyflow/react"
import type { HeapBlock, MemorySnapshot, Variable } from "~/lib/protocol"
import { handleId, parseAddress } from "./address"
import type { FrameNode } from "./components/frame-card"
import type { HeapNode } from "./components/heap-block-card"
import type { LaneNode } from "./components/lane-label"
import type { StaticNode } from "./components/static-card"

export type MemoryNode = FrameNode | HeapNode | LaneNode | StaticNode

type Column = "stack" | "heap"

// recebe seta
interface Target {
  node: string
  column: Column
  freed: boolean
}

// de onde a seta sai
interface Pointer {
  address: string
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
      id: `frame-${i}`,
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

type TargetAdressMap = Map<string, Target>

// uma seta por ponteiro: acha o alvo pelo endereço, sen  o bloco do heap que contém
export function buildEdges(memory: MemorySnapshot | null): Edge[] {
  const { targets, pointers } = indexMemory(memory)

  return pointers.flatMap((pointer) => {
    const target = targets.get(pointer.value)

    return target ? [buildEdge(pointer, target)] : []
  })
}

// percorre a memória juntando os ponteiros e os alvos (endereço -> onde a seta chega).
function indexMemory(memory: MemorySnapshot | null): {
  targets: TargetAdressMap
  pointers: Pointer[]
} {
  const targets: TargetAdressMap = new Map()
  const pointers: Pointer[] = []

  const addTarget = (address: string | null, node: string, column: Column, freed = false) => {
    if (address && !targets.has(address)) {
      targets.set(address, { node, column, freed })
    }
  }

  const findPointersAndTargets = ({ variable, node, column }: { variable: Variable; node: string; column: Column }) => {
    const address = parseAddress(variable.address)
    const value = parseAddress(variable.value)

    addTarget(address, node, column)

    if (variable.kind === "pointer" && address && value) {
      pointers.push({ address, value, node, column })
    }

    variable.fields?.forEach((field) => findPointersAndTargets({ variable: field, node, column }))
  }

  // estatica fica na coluna da stack por enquanto
  memory?.statics?.forEach((variable) => findPointersAndTargets({ variable, node: "static", column: "stack" }))

  memory?.frames?.forEach((frame, i) => {
    const variables = [...(frame.args ?? []), ...(frame.locals ?? [])]

    variables.forEach((variable) => findPointersAndTargets({ variable, node: `frame-${i}`, column: "stack" }))
  })

  const heap = memory?.heap ?? []

  heap
    .filter((block) => !isFreed(block))
    .forEach((block) => {
      addTarget(parseAddress(block.address), block.id, "heap") // proprio bloco pode ser um target (por enqunanto pelo menos)
                                                               // TODO: revisar isso

      if (block.content) findPointersAndTargets({ variable: block.content, node: block.id, column: "heap" })
    })

  heap
    .filter(isFreed)
    .forEach((block) => addTarget(parseAddress(block.address), block.id, "heap", true))

  return { targets, pointers }
}

function isFreed(block: HeapBlock): boolean {
  return block.status === "freed"
}

function buildEdge(pointer: Pointer, target: Target): Edge {
  const isSameColumn = pointer.column === target.column

  const side = (column: Column) => (column === "heap" && !isSameColumn ? "left" : "right")
  const stroke = target.freed ? "var(--memory-freed)" : `var(--memory-${pointer.column})`

  return {
    id: `${pointer.address}->${pointer.value}`,
    source: pointer.node,
    sourceHandle: handleId(pointer.address, side(pointer.column)),
    target: target.node,
    targetHandle: handleId(pointer.value, side(target.column)),
    type: isSameColumn ? "bow" : "default",
    markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
    animated: true,
    style: { stroke, strokeWidth: 1.5 },
  }
}
