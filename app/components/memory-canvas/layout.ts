import type { MemorySnapshot } from "~/lib/protocol";
import type { FrameNode } from "./components/frame-card";
import type { GlobalsNode } from "./globals-card";
import type { HeapNode } from "./heap-block-card";
import type { LaneNode } from "./lane-label";

export type MemoryNode = FrameNode | HeapNode | GlobalsNode | LaneNode;

const COLUMN = { stack: 0, heap: 520 };
const GAP = 24;

export function buildNodes(memory: MemorySnapshot | null): MemoryNode[] {
  const frames = memory?.frames ?? [];
  const globals = memory?.globals ?? [];
  const heap = memory?.heap ?? [];

  const maxSize = heap.reduce((max, b) => Math.max(max, b.size), 0);

  const nodes: MemoryNode[] = [
    {
      id: "lane-stack",
      type: "lane",
      position: { x: COLUMN.stack, y: -44 },
      data: { title: "Stack", tone: "stack", hint: `${frames.length} quadros` },
    },
    {
      id: "lane-heap",
      type: "lane",
      position: { x: COLUMN.heap, y: -44 },
      data: {
        title: "Heap",
        tone: "heap",
        hint: heap.length ? `${heap.length} blocos` : "sem alocações",
      },
    },
  ];

  frames.forEach((frame, i) => {
    nodes.push({
      id: `frame-${i}`,
      type: "frame",
      position: { x: COLUMN.stack, y: 0 },
      data: { frame, active: i === 0 },
    });
  });

  // globais na mesma coluna da stack pro enquanto
  if (globals.length)
    nodes.push({
      id: "globals",
      type: "globals",
      position: { x: COLUMN.stack, y: 0 },
      data: { globals },
    });

  heap.forEach((block, i) => {
    nodes.push({
      id: block.id,
      type: "heap",
      position: { x: COLUMN.heap, y: 0 },
      data: { block, index: i, maxSize },
    });
  });

  return nodes;
}

// empilha cada coluna usando a altura ja medida pelo react flow
export function stackColumns(nodes: MemoryNode[]): MemoryNode[] {
  const cursor = new Map<number, number>();

  return nodes.map((node) => {
    if (node.type === "lane") return node;

    const { x } = node.position;
    const y = cursor.get(x) ?? 0;

    cursor.set(x, y + (node.measured?.height ?? 0) + GAP);
    return node.position.y === y ? node : { ...node, position: { x, y } };
  });
}
