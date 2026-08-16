import { useEffect, useMemo, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { MemorySnapshot } from "~/lib/protocol";
import { FrameCard, type FrameNode } from "./frame-card";
import { HeapBlockCard, type HeapNode } from "./heap-block-card";
import { LaneLabel, type LaneNode } from "./lane-label";

type MemNode = FrameNode | HeapNode | LaneNode;

const nodeTypes = { frame: FrameCard, heap: HeapBlockCard, lane: LaneLabel };

const STACK_X = 0;
const HEAP_X = 470;

/** gdb prints pointers as "0x5f8a10" or "(Node *) 0x5f8a10" — compare numerically */
function addrKey(raw: string): string | null {
  const hex = raw.match(/0x[0-9a-fA-F]+/)?.[0];
  if (!hex) return null;
  const n = BigInt(hex);
  return n === 0n ? null : n.toString(16);
}

// card heights are estimated, not measured, so the vertical gaps are
// approximate. Swap for useNodesInitialized + a re-layout pass if cards overlap.
const frameHeight = (locals: number) =>
  55 + (locals ? locals * 56 + (locals - 1) * 6 : 20);

interface MemoryCanvasProps {
  fn: string | null;
  line: number | null;
  memory: MemorySnapshot | null;
}

export function MemoryCanvas({ fn, line, memory }: MemoryCanvasProps) {
  const flow = useRef<ReactFlowInstance<MemNode, Edge> | null>(null);

  const { nodes, edges } = useMemo(() => {
    const frames = memory?.frames ?? [];
    const heap = memory?.heap ?? [];
    const maxSize = heap.reduce((max, b) => Math.max(max, b.size), 0);
    const totalBytes = heap.reduce((sum, b) => sum + b.size, 0);
    const byAddr = new Map(
      heap.flatMap((b) => {
        const key = addrKey(b.address);
        return key ? [[key, b] as const] : [];
      }),
    );

    const nodes: MemNode[] = [
      {
        id: "lane-stack",
        type: "lane",
        position: { x: STACK_X, y: -44 },
        data: {
          title: "Stack",
          tone: "stack",
          hint: fn
            ? `pausado em ${fn}:${line ?? "?"}`
            : `${frames.length} quadros`,
        },
      },
      {
        id: "lane-heap",
        type: "lane",
        position: { x: HEAP_X, y: -44 },
        data: {
          title: "Heap",
          tone: "heap",
          hint: heap.length
            ? `${heap.length} blocos · ${totalBytes} B`
            : "sem alocações",
        },
      },
    ];
    const edges: Edge[] = [];

    let y = 0;
    frames.forEach((frame, i) => {
      const id = `frame-${i}`;
      const locals = frame.locals ?? [];
      nodes.push({
        id,
        type: "frame",
        position: { x: STACK_X, y },
        data: { frame, active: i === 0 },
      });
      y += frameHeight(locals.length) + 24;

      for (const v of locals) {
        if (!v.type.includes("*")) continue;
        const key = addrKey(v.value);
        const block = key && byAddr.get(key);
        if (!block) continue;
        edges.push({
          id: `${id}-${v.name}`,
          source: id,
          sourceHandle: v.name,
          target: `heap-${block.address}`,
          type: "smoothstep",
          animated: i === 0,
          // seta aponta pro heap, entao usa a cor do heap
          style: { stroke: "var(--heap)", strokeWidth: 1.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "var(--heap)" },
        });
      }
    });

    heap.forEach((block, i) => {
      nodes.push({
        id: `heap-${block.address}`,
        type: "heap",
        position: { x: HEAP_X, y: i * 68 },
        data: { block, maxSize },
      });
    });

    return { nodes, edges };
  }, [fn, line, memory]);

  // refit after React Flow has measured the new cards
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      flow.current?.fitView({ padding: 0.2, duration: 250, maxZoom: 1 }),
    );
    return () => cancelAnimationFrame(frame);
  }, [memory?.id]);

  const empty = nodes.length === 2;

  return (
    <section className="relative min-h-0 overflow-hidden rounded-xl border bg-canvas shadow-sm">
      <ReactFlow<MemNode, Edge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={(instance) => {
          flow.current = instance;
        }}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
        minZoom={0.3}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1}
          color="var(--canvas-dot)"
        />
        <Controls showInteractive={false} />
      </ReactFlow>

      {empty && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 p-6 text-center">
          <p className="text-sm text-muted-foreground">Memória vazia</p>
          <p className="text-xs text-muted-foreground/70">
            Execute o programa para inspecionar stack e heap.
          </p>
        </div>
      )}
    </section>
  );
}
