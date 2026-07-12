import type { Variable } from "~/lib/protocol";

export function VariableCard({ v }: { v: Variable }) {
  return (
    <div className="rounded-sm border bg-card px-2 py-1.5">
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-medium">{v.name}</span>
        <span className="text-xs text-muted-foreground">{v.type}</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-primary">{v.value}</span>
        <span className="text-xs text-muted-foreground">{v.address}</span>
      </div>
    </div>
  );
}
