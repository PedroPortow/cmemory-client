import { use } from "react"
import { Position } from "@xyflow/react"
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

function Variable({ variable, tag, showName = true, className }: VariableProps) {
  const address = parseAddress(variable.address)

  const isPointer = variable.kind === "pointer"

  const isDangling = isPointer && !parseAddress(variable.value) // verificar isso

  const isArray = variable.kind === "array"

  const isString = isArray && variable.type.includes("char")

  // const isEmptyString = isString && variable.value === '""'

  const changed = use(DiffContext).has(variable.address) && "bg-memory-changed/20"

  console.log(variable)

  return (
    <div className={cn("relative min-w-0", className)}>
      {address && <TargetHandles address={address} />}

      <div className="flex min-w-0 items-baseline gap-2">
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

        {variable.kind === "struct" || !isString ? null : (
          <span
            title={variable.value}
            className={cn("block ml-auto truncate rounded font-mono text-[13px]", changed)}
          >
            {variable.value}
          </span>
        )}

        {/*<span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/60">
          {variable.address}
        </span>*/}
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
        ) : null}
        {/*{variable.kind === "struct" ? (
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
        )}*/}
      </div>
    </div>
  )
}

export default Variable
