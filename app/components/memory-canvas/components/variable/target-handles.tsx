import { Handle, Position } from "@xyflow/react"
import { handleId } from "../../address"

const HIDDEN = "size-1! min-h-0! min-w-0! border-0! bg-transparent!"

// onde uma seta pode chegar. o pai precisa ser relative
function TargetHandles({ address }: { address: string }) {
  return (
    <>
      <Handle
        type="target"
        id={handleId(address, "left")}
        position={Position.Left}
        className={HIDDEN}
      />
      <Handle
        type="target"
        id={handleId(address, "right")}
        position={Position.Right}
        className={HIDDEN}
      />
    </>
  )
}

export { TargetHandles }
