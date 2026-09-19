import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  type Edge,
  type NodeChange,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Panel } from "~/components/ui/panel";
import type { MemorySnapshot } from "~/lib/protocol";
import { GlobalsCard } from "./globals-card";
import { HeapBlockCard } from "./heap-block-card";
import { LaneLabel } from "./lane-label";
import { buildNodes, stackColumns, type MemoryNode } from "./layout";
import { FrameCard } from "./components";

const nodeTypes = {
  frame: FrameCard,
  heap: HeapBlockCard,
  globals: GlobalsCard,
  lane: LaneLabel,
};

const NO_EDGES: Edge[] = [];

export function MemoryCanvas({ memory }: { memory: MemorySnapshot | null }) {
  const flow = useRef<ReactFlowInstance<MemoryNode, Edge> | null>(null);

  const built = useMemo(() => buildNodes(memory), [memory]);
  const [nodes, setNodes] = useState<MemoryNode[]>(built);

  useEffect(() => setNodes(built), [built]);

  const onNodesChange = useCallback(
    (changes: NodeChange<MemoryNode>[]) =>
      setNodes((current) => stackColumns(applyNodeChanges(changes, current))),
    [],
  );

  useEffect(() => {
    // reenquadra a cada snapshot
    const frame = requestAnimationFrame(() =>
      flow.current?.fitView({ padding: 0.2, duration: 250, maxZoom: 1 }),
    );
    return () => cancelAnimationFrame(frame);
  }, [memory?.id]);

  return (
    <Panel className="relative h-full min-h-0 bg-canvas">
      <ReactFlow<MemoryNode, Edge>
        nodes={nodes}
        edges={NO_EDGES}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onInit={(instance) => (flow.current = instance)}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
        minZoom={0.2}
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
        {/*<Controls showInteractive={false} />*/}
      </ReactFlow>
    </Panel>
  );
}
