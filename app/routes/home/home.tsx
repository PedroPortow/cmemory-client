import { useCallback, useRef, useState } from "react";
import type { Route } from "./+types/home";
import { Panel } from "~/components/ui/panel";
import { useDebugSession } from "~/routes/home/hooks/use-debug-session";
import { EditorPanel, type EditorHandle } from "./components/editor-panel";
import { ExecutionControls } from "./components/execution-controls";
import { MemoryCanvas } from "~/components/memory-canvas";
import { ConsoleWorkspace } from "./components/console-workspace";
import { ResizableWorkspace } from "./components/resizable-workspace";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Visualizador de Memória C" }];
}

export default function Home() {
  const session = useDebugSession();
  const editor = useRef<EditorHandle>(null);

  const { execute, clear } = session.commands;

  const onExecute = useCallback(() => {
    if (!editor.current) return;

    execute(editor.current.getSource(), "");
  }, [execute]);

  return (
    <main className="flex h-screen flex-col">
      <Panel className="shrink-0 px-2.5 py-2">
        <ExecutionControls session={session} onExecute={onExecute} />
      </Panel>

      <ConsoleWorkspace entries={session.console}>
        <ResizableWorkspace
          left={
            <EditorPanel
              ref={editor}
              line={session.line}
              readOnly={session.editorLocked}
              onChange={clear}
            />
          }
          right={<MemoryCanvas memory={session.memory} />}
        />
      </ConsoleWorkspace>
    </main>
  );
}
