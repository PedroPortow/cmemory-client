import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { HeapBlock } from "~/lib/protocol";

/** maxSize = largest block in the snapshot, used to scale the size bar */
export type HeapNode = Node<{ block: HeapBlock; maxSize: number }, "heap">;

export function HeapBlockCard({ data }: NodeProps<HeapNode>) {
  const { block, maxSize } = data;
  const ratio = maxSize > 0 ? Math.max(block.size / maxSize, 0.08) : 0;

  return (
    <div className="relative w-[200px] rounded-lg border border-heap/25 bg-card px-2.5 py-2 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate font-mono text-[13px] text-heap">
          {block.address}
        </span>
        <span className="shrink-0 rounded-full bg-heap/15 px-2 py-0.5 font-mono text-[10px] text-heap">
          {block.size} B
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-heap/50"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <Handle
        type="target"
        position={Position.Left}
        className="size-1! min-h-0! min-w-0! border-0! bg-transparent!"
      />
    </div>
  );
}
