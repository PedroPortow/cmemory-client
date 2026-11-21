import type { Variable as Var } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import Variable from "./variable"

export default function StructFields({ fields, className }: { fields: Var[]; className?: string }) {
  return (
    <div
      className={cn("ml-0.5 flex min-w-0 flex-col gap-1 border-l border-border pl-2.5", className)}
    >
      {fields.map((field) => (
        <Variable key={field.name} variable={field} />
      ))}
    </div>
  )
}
