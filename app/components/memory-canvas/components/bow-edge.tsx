import { BaseEdge, Position, type EdgeProps } from "@xyflow/react"

function BowEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  markerEnd,
  style,
}: EdgeProps) {
  const bow =
    (sourcePosition === Position.Right ? 1 : -1) * (48 + Math.abs(targetY - sourceY) * 0.2)

  return (
    <BaseEdge
      path={`M${sourceX},${sourceY} C${sourceX + bow},${sourceY} ${targetX + bow},${targetY} ${targetX},${targetY}`}
      markerEnd={markerEnd}
      style={style}
    />
  )
}

export { BowEdge }
