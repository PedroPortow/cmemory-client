import { useRef } from "react"
import { Group, Panel, Separator } from "react-resizable-panels"
import { EditorPanel, type EditorHandle } from "./components/editor-panel/editor-panel"
import { ExecutionControls } from "./components/execution-controls"
import { OutputConsole } from "./components/output-console"
import { MemoryCanvas } from "~/components/memory-canvas"
import { useDebugSession } from "~/hooks/use-debug-session/use-debug-session"

function Home() {
  const session = useDebugSession()
  const editor = useRef<EditorHandle>(null)

  return (
    <main className="relative h-screen overflow-hidden">
      <Group orientation="horizontal" className="absolute inset-0">
        <Panel defaultSize="38%" minSize="320px" className="flex min-h-0 flex-col bg-card">
          <ExecutionControls
            session={session}
            onExecute={() => editor.current && session.execute(editor.current.getSource())}
          />

          <Group orientation="vertical" className="min-h-0 flex-1">
            <Panel minSize="30%" className="flex flex-col">
              <EditorPanel
                ref={editor}
                line={session.line}
                readOnly={session.state.loading}
                onChange={session.clear}
              />
            </Panel>

            <OutputConsole entries={session.entries} />
          </Group>
        </Panel>

        <Separator className="w-px bg-border transition-colors hover:bg-primary data-[separator=active]:bg-primary" />

        <Panel minSize="380px" className="relative">
          <MemoryCanvas memory={session.memory} />
        </Panel>
      </Group>
    </main>
  )
}

export default Home
