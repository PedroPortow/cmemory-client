import { Handle, Position, useStore } from "@xyflow/react"

function PointerDot({ id, position }: { id: string; position: Position }) {
  const stroke = useStore(
    (state) => state.edges.find((edge) => edge.sourceHandle === id)?.style?.stroke,
  ) as string | undefined

  return (
    <Handle
      type="source"
      id={id}
      position={position}
      className={
        stroke
          ? "size-2! min-h-0! min-w-0! border-0!"
          : "size-1! min-h-0! min-w-0! border-0! bg-transparent!"
      }
      style={stroke ? { background: stroke } : undefined}
    />
  )
}

export { PointerDot }
