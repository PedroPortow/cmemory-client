import type { Variable as Var } from "~/lib/protocol"
import Variable from "./variable"

export default function StructFields({ fields }: { fields: Var[] }) {
  return (
    <div className="min-w-0 divide-y divide-border/60 rounded border border-border/60 bg-secondary">
      {fields.map((field) => (
        <Variable key={field.name} variable={field} className="px-2 py-1" />
      ))}
    </div>
  )
}
