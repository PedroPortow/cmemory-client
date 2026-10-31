import { use } from "react"
import type { Variable as Var } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import { parseAddress } from "../../address"
import { DiffContext } from "../../contexts/diff-context"
import { TargetHandles } from "./target-handles"
import StructFields from "./struct-fields"

// TODO ARRUMAR ISSO NO SERVER, TEMPORARIO
function cellValue(value: string): string {
  return value.replace(/^-?\d+ (?=')/, "").replace("'\\000'", "'\\0'")
}

function ArrayElements({ elements }: { elements: Var[] }) {
  const changed = use(DiffContext)

  if (elements.some((element) => element.kind !== "scalar")) {
    return <StructFields fields={elements} />
  }

  const values = elements.map((element) => cellValue(element.value))

  // as colunas ficam com a largura do maior valor
  const width = Math.max(4, ...values.map((value) => value.length)) + 2

  return (
    <div
      className="grid font-mono text-[12px] gap-1"
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${width}ch, 1fr))` }}
    >
      {values.map((value, index) => {
        const address = parseAddress(elements[index].address)

        return (
          <div
            key={index}
            className={cn(
              "relative bg-secondary border border-grey/60 px-1 py-2 rounded-sm text",
              changed.has(elements[index].address) && "bg-memory-changed/20",
            )}
          >
            {address && <TargetHandles address={address} />}
            <div className="text-[9px] text-muted-foreground">[{index}]</div>
            {value}
          </div>
        )
      })}
    </div>
  )
}

export { ArrayElements }
