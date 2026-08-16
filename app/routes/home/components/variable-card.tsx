import { Handle, Position } from "@xyflow/react";
import type { Variable } from "~/lib/protocol";
import { cn } from "~/lib/utils";

export function VariableCard({ v }: { v: Variable }) {
  const isPointer = v.type.includes("*");

  return (
    <div className="relative rounded-md border border-border/70 bg-background/60 px-2.5 py-1.5">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[13px] font-medium">{v.name}</span>
        <span className="truncate font-mono text-[11px] text-muted-foreground">
          {v.type}
        </span>
        <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60">
          {v.address}
        </span>
      </div>
      <div className="mt-0.5 flex items-center gap-1.5">
        {isPointer && (
          <span className="size-1.5 shrink-0 rounded-full bg-heap/70" />
        )}
        {/* title = valor inteiro POR ENQUANTO, PRECISA ARRUMAR */}
        <span
          title={v.value}
          className={cn(
            "truncate font-mono text-[13px]",
            isPointer && "text-heap",
          )}
        >
          {v.value}
        </span>
      </div>
      {/*  */}
      {isPointer && (
        <Handle
          type="source"
          id={v.name}
          position={Position.Right}
          className="size-1! min-h-0! min-w-0! border-0! bg-transparent!"
        />
      )}
    </div>
  );
}
