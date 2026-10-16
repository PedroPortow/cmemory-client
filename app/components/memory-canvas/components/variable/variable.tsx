import { use } from "react"
import { Handle, Position } from "@xyflow/react"
import type { Variable as Var } from "~/lib/protocol"
import { ArrayElements } from "./array-elements"
import StructFields from "./struct-fields"
import { parseAddress, handleId } from "../../address"
import { DiffContext } from "../../diff-context"
import { PointerDot } from "./pointer-dot"
import { cn } from "~/lib/utils"

const HANDLE = "size-1! min-h-0! min-w-0! border-0! bg-transparent!"

interface VariableProps {
  variable: Var
  tag?: string
  anchor?: boolean // pode receber ponteiro
  showName?: boolean
  className?: string
}

function Variable({ variable, tag, anchor = false, showName = true, className }: VariableProps) {
  const address = parseAddress(variable.address)

  const isPointer = variable.kind === "pointer"

  const isDangling = isPointer && !parseAddress(variable.value) // verificar isso

  const changed = use(DiffContext).has(variable.address) && "bg-memory-changed/20"

  return (
    <div className={cn("relative min-w-0", className)}>
      {anchor && address && (
        <>
          <Handle
            type="target"
            id={handleId(address, "left")}
            position={Position.Left}
            className={HANDLE}
          />
          <Handle
            type="target"
            id={handleId(address, "right")}
            position={Position.Right}
            className={HANDLE}
          />
        </>
      )}

      <div className="flex min-w-0 items-baseline gap-2">
        {showName && (
          <span className="shrink-0 font-mono text-[13px] font-medium">{variable.name}</span>
        )}
        {tag && (
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            {tag}
          </span>
        )}
        <span className="truncate font-mono text-[11px] text-muted-foreground">
          {variable.type}
        </span>
        <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60">
          {variable.address}
        </span>
        {isPointer && address && (
          <>
            <PointerDot id={handleId(address, "left")} position={Position.Left} />
            <PointerDot id={handleId(address, "right")} position={Position.Right} />
          </>
        )}
      </div>
      <div className="mt-1 min-w-0">
        {variable.kind === "struct" ? (
          <StructFields fields={variable.fields ?? []} />
        ) : variable.kind === "array" ? (
          <ArrayElements elements={variable.fields ?? []} />
        ) : isDangling ? (
          <span
            className={cn(
              "inline-block rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground",
              changed,
            )}
          >
            NULL
          </span>
        ) : (
          <span
            title={variable.value}
            className={cn("block truncate rounded font-mono text-[13px]", changed)}
          >
            {variable.value}
          </span>
        )}
      </div>
    </div>
  )
}

export default Variable
