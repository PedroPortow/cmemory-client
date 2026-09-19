import { type ReactNode, useSyncExternalStore } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { cn } from "~/lib/utils";

const DESKTOP_LAYOUT = "(min-width: 64rem)";

function subscribeToDesktopLayout(onChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_LAYOUT);
  mediaQuery.addEventListener("change", onChange);

  return () => mediaQuery.removeEventListener("change", onChange);
}

function getDesktopLayout() {
  return window.matchMedia(DESKTOP_LAYOUT).matches;
}

export function ResizableWorkspace({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  const isDesktop = useSyncExternalStore(
    subscribeToDesktopLayout,
    getDesktopLayout,
    () => false,
  );
  const orientation = isDesktop ? "horizontal" : "vertical";

  return (
    <Group
      key={orientation}
      orientation={orientation}
      className="min-h-0 flex-1"
    >
      <Panel
        defaultSize={isDesktop ? "52.5%" : "50%"}
        minSize={isDesktop ? "320px" : "25%"}
        className="min-h-0 min-w-0"
      >
        {left}
      </Panel>

      <Separator
        className={cn(
          "group flex shrink-0 items-center justify-center rounded-sm outline-none focus-visible:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60",
          isDesktop ? "w-3 cursor-col-resize" : "h-3 cursor-row-resize",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary group-data-[separator=active]:bg-primary",
            isDesktop ? "h-12 w-1" : "h-1 w-12",
          )}
        />
      </Separator>

      <Panel minSize={isDesktop ? "380px" : "25%"} className="min-h-0 min-w-0">
        {right}
      </Panel>
    </Group>
  );
}
