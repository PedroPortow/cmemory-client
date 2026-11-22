import dagre from "@dagrejs/dagre"
import { MarkerType, type Edge, type XYPosition } from "@xyflow/react"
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

const CARD_WIDTH = 320
const SAME_COLUMN = CARD_WIDTH / 2 // distancia entre nos abaixo da qual a seta vira arco

const LANE_HEIGHT = 44 // titulo da lane ate o primeiro card
const SECTION_GAP = 32 // entre a regiao estatica e a stack
const DEFAULT_HEIGHT = 120 // antes do react flow medir o no

const pluralize = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function buildNodes(memory: MemorySnapshot | null): MemoryNode[] {
  const frames = memory?.frames ?? []
  const statics = memory?.statics ?? []
  const heap = memory?.heap ?? []

  return [
    ...(statics.length
      ? [
          {
            id: "lane-static",
            type: "lane",
            position: { x: COLUMNS.stack.x, y: 0 },
            draggable: true,
            data: {
              title: "Estática",
              tone: "static",
              hint: pluralize(statics.length, "variável", "variáveis"),
            },
          } satisfies LaneNode,
          {
            id: "static",
            type: "static",
            position: { x: COLUMNS.stack.x, y: 0 },
            draggable: true,
            data: { variables: statics },
          } satisfies StaticNode,
        ]
      : []),
    {
      id: "lane-stack",
      type: "lane",
      position: { x: COLUMNS.stack.x, y: 0 },
      draggable: true,
      data: {
        title: "Stack",
        tone: "stack",
        hint: frames.length ? pluralize(frames.length, "quadro", "quadros") : "sem chamadas",
      },
    },
    {
      id: "lane-heap",
      type: "lane",
      position: { x: COLUMNS.heap.x, y: 0 },
      data: {
        title: "Heap",
        tone: "heap",
        hint: heap.length ? pluralize(heap.length, "bloco", "blocos") : "sem alocações",
      },
    },
    ...frames
      .map((frame, i): FrameNode => ({
        id: `frame-${i}`,
        type: "frame",
        position: { x: COLUMNS.stack.x, y: 0 },
        draggable: true,
        data: { frame, active: i === 0 },
      }))
      .reverse(),
    ...heap.map((block): HeapNode => ({
      id: block.id,
      type: "heap",
      position: { x: COLUMNS.heap.x, y: 0 },
      draggable: true,
      data: { block },
    })),
  ]
}

export function columnOf(node: MemoryNode): Column {
  return node.type === "heap" || node.id === "lane-heap" ? "heap" : "stack"
}

// stack empilhada na mao (ordem dos frames importa), heap pelo dagre
export function layout(
  nodes: MemoryNode[],
  arrows: Arrow[],
  pinned: ReadonlyMap<string, XYPosition>,
  stackOffset: XYPosition,
): MemoryNode[] {
  const heap = layoutHeap(nodes, arrows)
  let bottom = 0

  return nodes.map((node) => {
    const position = pinned.get(node.id) ?? heap.get(node.id)

    if (position) return moveTo(node, position)
    if (columnOf(node) === "heap") return node

    const isLane = node.type === "lane"
    const y = isLane && bottom ? bottom + SECTION_GAP : bottom

    bottom =
      y + (isLane ? LANE_HEIGHT : (node.measured?.height ?? DEFAULT_HEIGHT) + COLUMNS.stack.gap)

    return moveTo(node, { x: COLUMNS.stack.x + stackOffset.x, y: y + stackOffset.y })
  })
}

// https://github.com/xyflow/xyflow/blob/main/examples/react/src/examples/Layouting/index.tsx
// dagre recebe nos com tamanho e as setas heap -> heap, devolve posicoes em camadas da esquerda pra direita
function layoutHeap(nodes: MemoryNode[], arrows: Arrow[]): Map<string, XYPosition> {
  const graph = new dagre.graphlib.Graph()

  graph.setDefaultEdgeLabel(() => ({}))
  graph.setGraph({
    rankdir: "LR",
    align: "UL",
    nodesep: COLUMNS.heap.gap,
    ranksep: 120,
    marginx: COLUMNS.heap.x,
    marginy: LANE_HEIGHT,
  })

  nodes
    .filter((node) => node.type === "heap")
    .forEach((node) =>
      graph.setNode(node.id, {
        width: CARD_WIDTH,
        height: node.measured?.height ?? DEFAULT_HEIGHT,
      }),
    )

  // dagre empilha os filhos na ordem inversa das setas; invertendo, esq fica em cima de dir
  arrows
    .filter(({ pointer, target }) => pointer.column === "heap" && target.column === "heap")
    .reverse()
    .forEach(({ pointer, target }) => graph.setEdge(pointer.node, target.node))

  dagre.layout(graph)

  return new Map(
    graph.nodes().map((id) => {
      const { x, y, width, height } = graph.node(id)

      return [id, { x: x - width / 2, y: y - height / 2 }]
    }),
  )
}

function moveTo(node: MemoryNode, position: XYPosition): MemoryNode {
  return node.position.x === position.x && node.position.y === position.y
    ? node
    : { ...node, position }
}

export interface Arrow {
  pointer: Pointer
  target: Target
}

// o lado de cada ponta sai da posição atual dos nós, então segue o arraste
// (os nos tem a mesma largura, entao basta comparar o x do canto)
export function buildEdges(arrows: Arrow[], nodes: MemoryNode[]): Edge[] {
  const position = new Map(nodes.map((node) => [node.id, node.position]))
  const at = (node: string) => position.get(node) ?? { x: 0, y: 0 }

  return arrows.map(({ pointer, target }) => {
    const dx = at(target.node).x - at(pointer.node).x

    return buildEdge(pointer, target, dx)
  })
}

// uma seta por ponteiro: percorre a memória juntando ponteiros e alvos (endereço -> onde a seta chega)
// e liga cada ponteiro ao alvo pelo endereço, senão ao bloco do heap que contém.
export function findArrows(memory: MemorySnapshot | null): Arrow[] {
  const targets = new Map<string, Target>()
  const pointers: Pointer[] = []

  const addTarget = (address: string | null, node: string, column: Column, freed = false) => {
    if (address && !targets.has(address)) {
      targets.set(address, { node, column, freed })
    }
  }

  const findPointersAndTargets = ({
    variable,
    node,
    column,
  }: {
    variable: Variable
    node: string
    column: Column
  }) => {
    const address = parseAddress(variable.address)
    const value = parseAddress(variable.value)

    addTarget(address, node, column)

    if (variable.kind === "pointer" && address && value) {
      pointers.push({ address, value, node, column })
    }

    variable.fields?.forEach((field) => findPointersAndTargets({ variable: field, node, column }))
  }

  // estatica fica na coluna da stack por enquanto
  memory?.statics?.forEach((variable) =>
    findPointersAndTargets({ variable, node: "static", column: "stack" }),
  )

  memory?.frames?.forEach((frame, i) => {
    const variables = [...(frame.args ?? []), ...(frame.locals ?? [])]

    variables.forEach((variable) =>
      findPointersAndTargets({ variable, node: `frame-${i}`, column: "stack" }),
    )
  })

  const heap = memory?.heap ?? []

  heap
    .filter((block) => !isFreed(block))
    .forEach((block) => {
      addTarget(parseAddress(block.address), block.id, "heap") // proprio bloco pode ser um target (por enqunanto pelo menos)
      // TODO: revisar isso

      if (block.content)
        findPointersAndTargets({ variable: block.content, node: block.id, column: "heap" })
    })

  heap
    .filter(isFreed)
    .forEach((block) => addTarget(parseAddress(block.address), block.id, "heap", true))

  return pointers.flatMap((pointer) => {
    const target = targets.get(pointer.value)

    return target ? [{ pointer, target }] : []
  })
}

function isFreed(block: HeapBlock): boolean {
  return block.status === "freed"
}

// dx = x destino - x origem (dif horizontal de posicao inicio e fim da seta)
function buildEdge(pointer: Pointer, target: Target, dx: number): Edge {
  const isSameColumn = Math.abs(dx) < SAME_COLUMN
  const from = isSameColumn || dx > 0 ? "right" : "left"
  const to = !isSameColumn && dx > 0 ? "left" : "right"

  const region = pointer.node === "static" ? "static" : pointer.column
  const stroke = target.freed ? "var(--destructive)" : `var(--memory-${region})`

  return {
    id: `${pointer.address}->${pointer.value}`,
    source: pointer.node,
    sourceHandle: handleId(pointer.address, from),
    target: target.node,
    targetHandle: handleId(pointer.value, to),
    type: isSameColumn ? "bow" : "default",
    markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 14, height: 14 },
    style: { stroke, strokeWidth: 1.5, strokeDasharray: target.freed ? "4 3" : undefined },
  }
}
