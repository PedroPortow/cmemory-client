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
  const right = sourcePosition === Position.Right
  const bow = (right ? 1 : -1) * (48 + Math.abs(targetY - sourceY) * 0.2)
  const x = (right ? Math.max(sourceX, targetX) : Math.min(sourceX, targetX)) + bow

  return (
    <BaseEdge
      path={`M${sourceX},${sourceY} C${x},${sourceY} ${x},${targetY} ${targetX},${targetY}`}
      markerEnd={markerEnd}
      style={style}
    />
  )
}

export { BowEdge }
