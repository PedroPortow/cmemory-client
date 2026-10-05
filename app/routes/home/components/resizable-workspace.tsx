import type { ReactNode } from "react"
import { Group, Panel, Separator } from "react-resizable-panels"

export function ResizableWorkspace({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <Group orientation="horizontal" className="min-h-0 flex-1">
      <Panel defaultSize="52.5%" minSize="320px" className="min-h-0 min-w-0 scrollbar-none">
        {left}
      </Panel>

      <Separator className="group flex w-3 shrink-0 cursor-col-resize items-center justify-center rounded-sm outline-none focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60">
        <span
          aria-hidden="true"
          className="h-12 w-1 rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[separator=active]:bg-primary"
        />
      </Separator>

      <Panel minSize="380px" className="min-h-0 min-w-0 scrollbar-none">
        {right}
      </Panel>
    </Group>
  )
}
