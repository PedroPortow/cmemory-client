import type { Node, NodeProps } from "@xyflow/react";
import CanvasCard from "./canvas-card";
import { VariableList } from "./variables-list";
import type { Variable as VariableT } from "~/lib/protocol";

export type StaticNode = Node<{ variables: VariableT[] }, "static">

function StaticCard({ data }: NodeProps<StaticNode>) {
  return (
    <CanvasCard className="border-memory-static/40 shadow-none">
      <VariableList
        variables={data.variables.map((variable) => ({ variable }))}
        className="rounded-lg"
      />
    </CanvasCard>
  )
}

export { StaticCard }
