import { useId, useState } from "react"
import { Panel, Separator, usePanelRef } from "react-resizable-panels"
import { Terminal } from "lucide-react"
import type { ConsoleEntry } from "~/hooks/use-debug-session/types"

const HEADER_HEIGHT = 36

const colors: Record<ConsoleEntry["kind"], string> = {
  stdout: "text-foreground",
  info: "text-muted-foreground",
  error: "text-destructive",
}

// separador + painel recolhivel, usado dentro de um Group vertical
export function OutputConsole({ entries }: { entries: ConsoleEntry[] }) {
  const panel = usePanelRef()
  const [open, setOpen] = useState(false)
  const contentId = useId()

  function toggle() {
    if (panel.current?.isCollapsed()) panel.current.expand()
    else panel.current?.collapse()
  }

  return (
    <>
      <Separator className="h-px bg-border transition-colors hover:bg-primary data-[separator=active]:bg-primary" />

      <Panel
        panelRef={panel}
        collapsible
        collapsedSize={HEADER_HEIGHT}
        defaultSize={HEADER_HEIGHT}
        minSize="112px"
        groupResizeBehavior="preserve-pixel-size"
        onResize={({ inPixels }) => setOpen(inPixels > HEADER_HEIGHT + 0.5)}
        className="flex min-h-0 flex-col"
      >
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={contentId}
          title={open ? "Recolher saída" : "Expandir saída"}
          className="flex h-9 w-full shrink-0 items-center gap-2 px-3 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60"
        >
          <Terminal className="size-3.5 text-muted-foreground" />
          <span className="text-xs font-medium">Terminal</span>
          <span className="text-[11px] text-muted-foreground">{entries.length}</span>
        </button>

        <div
          id={contentId}
          hidden={!open}
          className="min-h-0 flex-1 overflow-auto px-3 py-2 font-mono text-xs"
        >
          {entries.length === 0 ? (
            <p className="text-muted-foreground/70">sem saída</p>
          ) : (
            entries.map((e, i) => (
              <pre key={i} className={`whitespace-pre-wrap ${colors[e.kind]}`}>
                {e.text}
              </pre>
            ))
          )}
        </div>
      </Panel>
    </>
  )
}
