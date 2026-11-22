import { use } from "react"
import { Position, useStore } from "@xyflow/react"
import type { Variable as Var } from "~/lib/protocol"
import { ArrayElements } from "./array-elements"
import StructFields from "./struct-fields"
import { parseAddress, handleId } from "../../address"
import { AddressContext } from "../../contexts/address-context"
import { PointerDot } from "./pointer-dot"
import { TargetHandles } from "./target-handles"
import { cn } from "~/lib/utils"

interface VariableProps {
  variable: Var
  tag?: string
  showName?: boolean
}

function Variable({ variable, tag, showName = true }: VariableProps) {
  const address = parseAddress(variable.address)
  const isPointer = variable.kind === "pointer"
  const target = isPointer ? parseAddress(variable.value) : null
  const isNull = isPointer && !target
  const isString = variable.kind === "array" && variable.type.includes("char")
  const showAddress = use(AddressContext)

  const linked = useStore(
    (state) =>
      !!address &&
      state.edges.some(
        (edge) =>
          edge.sourceHandle === handleId(address, "left") ||
          edge.sourceHandle === handleId(address, "right"),
      ),
  )

  const showValue = variable.kind === "scalar" || variable.kind === "other" || isString || (isPointer && !isNull)

  const value = linked && target ? `0x${target}` : variable.value

  return (
    <div className="relative min-w-0">
      {/* as setas saem e chegam na borda do card (o px-3 da lista), nao em cima do valor */}
      {address && (
        <div className="pointer-events-none absolute inset-y-0 -inset-x-3">
          <TargetHandles address={address} />
          {isPointer && (
            <>
              <PointerDot id={handleId(address, "left")} position={Position.Left} />
              <PointerDot id={handleId(address, "right")} position={Position.Right} />
            </>
          )}
        </div>
      )}

      <div className="flex min-w-0 items-baseline gap-2 font-mono">
        {showName && (
          <span title={variable.name} className="truncate text-[13px] font-medium">
            {variable.name}
          </span>
        )}

        {/* com enderecos o tipo desce pra segunda linha, senao o nome nao cabe */}
        {!showAddress && (
          <span title={variable.type} className="shrink-2 truncate text-[11px] text-muted-foreground">
            {variable.type}
          </span>
        )}

        {tag && (
          <span className="shrink-0 rounded bg-muted px-1 text-[11px] text-muted-foreground">
            {tag}
          </span>
        )}

        {showValue && (
          <span
            title={variable.value}
            className={cn(
              "ml-auto min-w-0 shrink truncate rounded px-1 text-[13px]",
              isPointer && "text-xs text-muted-foreground",
            )}
          >
            {value}
          </span>
        )}

        {isNull && (
          <span className="ml-auto shrink-0 rounded bg-muted px-1 text-[11px] text-muted-foreground">
            NULL
          </span>
        )}
      </div>

      {showAddress && (
        <div className="flex min-w-0 items-baseline gap-2 font-mono text-[11px] text-muted-foreground">
          <span title={variable.type} className="shrink-2 truncate text-[11px] text-muted-foreground">
            {variable.type}
          </span>
          {address && (
            <span title={variable.address} className="shrink-0 tabular-nums">
              @0x{address}
            </span>
          )}
        </div>
      )}

      {variable.kind === "struct" ? (
        <StructFields fields={variable.fields ?? []} className="mt-1" />
      ) : variable.kind === "array" ? (
        <ArrayElements elements={variable.fields ?? []} className="mt-1.5" />
      ) : null}
    </div>
  )
}

export default Variable
