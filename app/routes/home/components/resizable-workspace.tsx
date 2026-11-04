import type { ReactNode } from "react"
import { Group, Panel, Separator } from "react-resizable-panels"

export function ResizableWorkspace({
  children,
  onResize,
}: {
  children: ReactNode
  onResize: (width: number) => void
}) {
  return (
    <Group orientation="horizontal" className="pointer-events-none absolute inset-0 p-3">
      <Panel
        defaultSize="52.5%"
        minSize="320px"
        onResize={({ inPixels }) => onResize(inPixels)}
        className="pointer-events-auto flex min-h-0 min-w-0 flex-col"
      >
        {children}
      </Panel>

      <Separator className="group pointer-events-auto flex w-3 shrink-0 cursor-col-resize items-center justify-center rounded-sm outline-none focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60">
        <span
          aria-hidden="true"
          className="h-12 w-1 rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[separator=active]:bg-primary"
        />
      </Separator>

      <Panel minSize="380px" />
    </Group>
  )
}
