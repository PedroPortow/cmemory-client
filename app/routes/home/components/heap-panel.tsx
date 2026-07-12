import { Badge } from "~/components/ui/badge";
import type { MemorySnapshot } from "~/lib/protocol";
import { PanelHeader } from "./panel-header";

export function HeapPanel({ memory }: { memory: MemorySnapshot | null }) {
  const heap = memory?.heap ?? [];
  const total = heap.reduce((sum, b) => sum + b.size, 0);

  return (
    <div className="flex min-h-0 flex-col border-l">
      <PanelHeader
        title="HEAP"
        hint={heap.length ? `${heap.length} blocks · ${total} B` : undefined}
      />
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
        {heap.length === 0 && (
          <p className="px-1 text-xs text-muted-foreground">no allocations</p>
        )}
        {heap.map((b) => (
          <div
            key={b.address}
            className="flex items-baseline justify-between rounded-sm border bg-card px-2 py-1.5"
          >
            <span className="text-sm text-primary">{b.address}</span>
            <Badge variant="secondary" className="text-xs">
              {b.size} B
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
