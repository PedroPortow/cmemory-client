import { type ReactNode, useState } from "react";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";
import type { ConsoleEntry } from "~/routes/home/hooks/use-debug-session";
import { OutputConsole } from "./output-console";

const COLLAPSED_HEIGHT = 38;

export function ConsoleWorkspace({
  children,
  entries,
  input,
}: {
  children: ReactNode;
  entries: ConsoleEntry[];
  input?: ReactNode;
}) {
  const consolePanel = usePanelRef();
  const [open, setOpen] = useState(false);

  function toggleConsole() {
    const panel = consolePanel.current;
    if (!panel) return;

    if (panel.isCollapsed()) {
      panel.expand();
    } else {
      panel.collapse();
    }
  }

  return (
    <Group orientation="vertical" className="min-h-0 flex-1">
      <Panel minSize="30%" className="flex min-h-0 flex-col">
        {children}
      </Panel>

      <Separator
        aria-label="Redimensionar console de saída"
        className="group flex h-3 shrink-0 cursor-row-resize items-center justify-center rounded-sm outline-none focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        <span
          aria-hidden="true"
          className="h-1 w-12 rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[separator=active]:bg-primary"
        />
      </Separator>

      <Panel
        panelRef={consolePanel}
        collapsible
        collapsedSize={COLLAPSED_HEIGHT}
        defaultSize={COLLAPSED_HEIGHT}
        minSize="112px"
        groupResizeBehavior="preserve-pixel-size"
        onResize={({ inPixels }) => setOpen(inPixels > COLLAPSED_HEIGHT + 0.5)}
        className="min-h-0"
      >
        <OutputConsole
          entries={entries}
          input={input}
          open={open}
          onToggle={toggleConsole}
        />
      </Panel>
    </Group>
  );
}
