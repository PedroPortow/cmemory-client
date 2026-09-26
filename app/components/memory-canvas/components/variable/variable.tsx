import { Handle, Position } from "@xyflow/react"
import type { Variable as Var } from "~/lib/protocol"
import ArrayElements from "./array-elements"
import StructFields from "./struct-fields"
import { parseAddress, handleId } from "../../address"
import { PointerDot } from "./pointer-dot"
import { cn } from "~/lib/utils"

const HANDLE = "size-1! min-h-0! min-w-0! border-0! bg-transparent!"

interface VariableProps {
  variable: Var
  tag?: string
  label?: string
  anchor?: boolean // pode receber ponteiro
  showAdress?: boolean
  showName?: boolean
  showType?: boolean
  compact?: boolean
}

function Variable({
  variable,
  tag,
  label,
  anchor = false,
  showAdress = true,
  showName = true,
  showType = true,
  compact = false,
}: VariableProps) {
  const address = parseAddress(variable.address)

  const isPointer = variable.kind === "pointer"

  const isDangling = isPointer && !parseAddress(variable.value) // verificar isso

  const inline = compact && variable.kind !== "struct" && variable.kind !== "array"

  return (
    <div
      className={cn(
        "relative min-w-0 p-2",
        inline && "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-3",
      )}
      title={compact ? `${variable.type} · ${variable.address}` : undefined}
    >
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
          <span
            className={cn("font-mono text-[13px] font-medium", compact ? "truncate" : "shrink-0")}
          >
            {label ?? variable.name}
          </span>
        )}
        {tag && (
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            {tag}
          </span>
        )}
        {showType && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">
            {variable.type}
          </span>
        )}
        {showAdress && (
          <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60">
            {variable.address}
          </span>
        )}
        {isPointer && address && (
          <>
            <PointerDot id={handleId(address, "left")} position={Position.Left} />
            <PointerDot id={handleId(address, "right")} position={Position.Right} />
          </>
        )}
      </div>
      <div className={cn("min-w-0", inline ? "text-right" : "mt-1")}>
        {variable.kind === "struct" ? (
          <StructFields fields={variable.fields ?? []} />
        ) : variable.kind === "array" ? (
          <ArrayElements elements={variable.fields ?? []} />
        ) : isDangling ? (
          <span className="inline-block rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            NULL ?????????
          </span>
        ) : (
          <span title={variable.value} className="block truncate font-mono text-[13px]">
            {variable.value}
          </span>
        )}
      </div>
    </div>
  )
}

export default Variable
