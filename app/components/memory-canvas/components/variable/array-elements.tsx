import { Fragment, use } from "react"
import type { Variable as Var } from "~/lib/protocol"
import { cn } from "~/lib/utils"
import { parseAddress } from "../../address"
import { AddressContext } from "../../contexts/address-context"
import { TargetHandles } from "./target-handles"
import StructFields from "./struct-fields"

const TERMINATOR = "\\0"

const isScalar = (variable: Var) => variable.kind === "scalar" || (variable.kind === "other" && !variable.fields?.length)

const columnWidth = (values: string[], min = 2) => Math.max(min, ...values.map((value) => value.length)) + 2

function Cell({ element, width, className }: { element: Var; width: number; className?: string }) {
  const address = parseAddress(element.address)

  return (
    <div
      title={element.value}
      style={{ minWidth: `${width}ch` }}
      className={cn("relative h-6 truncate border-border px-0.5 text-center leading-6", className)}
    >
      {address && <TargetHandles address={address} />}
      {element.value}
    </div>
  )
}

function AddressLabel({ address }: { address: string }) {
  const hex = parseAddress(address)

  return (
    <span title={address} className="px-1 text-[9px] text-muted-foreground/70 tabular-nums">
      {hex && `0x${hex}`}
    </span>
  )
}

const Index = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn("text-[10px] text-muted-foreground", className)}>{children}</span>
)

function ScalarValues({ elements }: { elements: Var[] }) {
  const showAddress = use(AddressContext)
  const values = elements.map((element) => element.value)
  const width = columnWidth(values)
  const end = values.indexOf(TERMINATOR)

  return (
    <div className="flex flex-wrap gap-y-1.5 pl-px font-mono text-[12px]">
      {elements.map((element, index) => (
        <div key={index} className="-ml-px flex flex-col text-center">
          <Cell
            element={element}
            width={width}
            className={cn(
              "border",
              index === end && "text-muted-foreground",
              end >= 0 && index > end && "text-muted-foreground/40",
            )}
          />
          <Index>{index}</Index>
          {showAddress && <AddressLabel address={element.address} />}
        </div>
      ))}
    </div>
  )
}

function Table({ rows }: { rows: Var[] }) {
  const showAddress = use(AddressContext)
  const cells = (row: Var) => row.fields ?? []
  const columns = cells(rows[0]).map((field, index) =>
    rows[0].kind === "array" ? String(index) : field.name,
  )
  const widths = columns.map((column, index) =>
    columnWidth([column, ...rows.map((row) => cells(row)[index]?.value ?? "")]),
  )

  return (
    <div className="overflow-x-auto font-mono text-[12px]">
      <div
        className="grid w-max items-center"
        style={{ gridTemplateColumns: `auto ${widths.map((w) => `${w}ch`).join(" ")} auto` }}
      >
        <span />
        {columns.map((column, index) => (
          <Index key={index} className="truncate text-center">
            {column}
          </Index>
        ))}
        <span />

        {rows.map((row, r) => (
          <Fragment key={r}>
            <Index className="pr-1.5 text-right">{r}</Index>
            {cells(row).map((cell, c) => (
              <Cell
                key={c}
                element={cell}
                width={widths[c]}
                className={cn("border-r border-b", c === 0 && "border-l", r === 0 && "border-t")}
              />
            ))}
            <span className="pl-1.5">{showAddress && <AddressLabel address={row.address} />}</span>
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function ArrayElements({ elements, className }: { elements: Var[]; className?: string }) {
  if (!elements.length) return null

  const content = elements.every(isScalar) ? (
    <ScalarValues elements={elements} />
  ) : elements.every((element) => element.fields?.length && element.fields.every(isScalar)) ? (
    <Table rows={elements} />
  ) : (
    <StructFields fields={elements} />
  )

  return <div className={cn("min-w-0", className)}>{content}</div>
}

export { ArrayElements }
