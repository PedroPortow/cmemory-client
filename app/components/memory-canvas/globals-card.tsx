import type { Node, NodeProps } from "@xyflow/react";
import type { Variable as Var } from "~/lib/protocol";
import Variable from "./variable";

export type GlobalsNode = Node<{ globals: Var[] }, "globals">;

export function GlobalsCard({ data }: NodeProps<GlobalsNode>) {
  return (
    <div className="w-[320px] rounded-lg border border-border/70 bg-card shadow-sm">
      <div className="flex items-baseline gap-2 border-b border-border/60 px-2.5 py-2">
        <span className="font-mono text-[13px] font-semibold text-muted-foreground">
          globais
        </span>
        <span className="font-mono text-[11px] text-muted-foreground/60">
          vivem o programa inteiro
        </span>
      </div>
      <div className="flex flex-col gap-1.5 p-2">
        {data.globals.map((variable) => (
          <Variable key={variable.name} variable={variable} />
        ))}
      </div>
    </div>
  );
}
