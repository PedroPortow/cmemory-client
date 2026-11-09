import { use } from "react"
import { Position, useStore } from "@xyflow/react"
import type { Variable as Var } from "~/lib/protocol"
import { ArrayElements } from "./array-elements"
import StructFields from "./struct-fields"
import { parseAddress, handleId } from "../../address"
import { DiffContext } from "../../contexts/diff-context"
import { PointerDot } from "./pointer-dot"
import { TargetHandles } from "./target-handles"
import { cn } from "~/lib/utils"

interface VariableProps {
  variable: Var
  tag?: string
  showName?: boolean
  className?: string
}

function shortAddress(addr: string): string {
  return addr.slice(-4).padStart(4, "0")
}

function Variable({ variable, tag, showName = true, className }: VariableProps) {
  const address = parseAddress(variable.address)
  const isPointer = variable.kind === "pointer"
  const target = isPointer ? parseAddress(variable.value) : null
  const isNull = isPointer && !target
  const isString = variable.kind === "array" && variable.type.includes("char")
  const changed = use(DiffContext).has(variable.address) && "bg-memory-changed/20"

  // ponteiro com seta mostra o endereco curto do alvo; sem seta (lixo, fora da memoria vista) mostra o valor cru
  const linked = useStore(
    (state) =>
      !!address &&
      state.edges.some(
        (edge) =>
          edge.sourceHandle === handleId(address, "left") ||
          edge.sourceHandle === handleId(address, "right"),
      ),
  )

  const showValue =
    variable.kind === "scalar" || variable.kind === "other" || isString || (isPointer && !isNull)

  const value = linked && target ? `${shortAddress(target)}` : variable.value

  return (
    <div className={cn("relative min-w-0", className)}>
      {address && <TargetHandles address={address} />}

      <div className="flex min-w-0 items-baseline gap-2">
        {/*{address && (
          <span
            title={variable.address}
            className="shrink-0 font-mono text-[11px] text-muted-foreground/70 tabular-nums"
          >
            {shortAddress(address)}
          </span>
        )}*/}

        {showName && (
          <span title={variable.name} className="truncate font-mono text-[13px] font-medium">
            {variable.name}
          </span>
        )}

        <span className="truncate font-mono text-[11px] text-muted-foreground">
          {variable.type}
        </span>

        {tag && (
          <span className="shrink-0 rounded bg-muted px-1 font-mono text-[9px] text-muted-foreground">
            {tag}
          </span>
        )}

        {showValue && (
          <span
            title={variable.value}
            className={cn(
              "ml-auto min-w-0 shrink truncate rounded px-1 font-mono text-[13px]",
              isPointer && "text-xs text-muted-foreground",
              changed,
            )}
          >
            {value}
          </span>
        )}

        {isNull && (
          <span
            className={cn(
              "ml-auto shrink-0 rounded bg-muted px-1 font-mono text-[11px] text-muted-foreground",
              changed,
            )}
          >
            NULL
          </span>
        )}

        {isPointer && address && (
          <>
            <PointerDot id={handleId(address, "left")} position={Position.Left} />
            <PointerDot id={handleId(address, "right")} position={Position.Right} />
          </>
        )}
      </div>

      {variable.kind === "struct" ? (
        <div className="mt-1 min-w-0">
          <StructFields fields={variable.fields ?? []} />
        </div>
      ) : variable.kind === "array" ? (
        <div className="mt-1 min-w-0">
          <ArrayElements elements={variable.fields ?? []} />
        </div>
      ) : null}
    </div>
  )
}

export default Variable
