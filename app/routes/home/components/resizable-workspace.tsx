import type { ReactNode } from "react"
import { Group, Panel, Separator } from "react-resizable-panels"

export function ResizableWorkspace({
  children,
  canvas,
}: {
  children: ReactNode
  canvas: ReactNode
}) {
  return (
    <Group orientation="horizontal" className="absolute inset-0">
      <Panel
        defaultSize="38%"
        minSize="320px"
        className="flex min-h-0 min-w-0 flex-col py-3 pl-3"
      >
        {children}
      </Panel>

      <Separator className="group flex w-3 shrink-0 cursor-col-resize items-center justify-center rounded-sm outline-none focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60">
        <span
          aria-hidden="true"
          className="h-12 w-1 rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[separator=active]:bg-primary"
        />
      </Separator>

      <Panel minSize="380px" className="relative">
        {canvas}
      </Panel>
    </Group>
  )
}
